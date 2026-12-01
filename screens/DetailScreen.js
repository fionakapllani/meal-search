import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '../theme';

const API_URL = 'https://www.themealdb.com/api/json/v1/1';

// TheMealDB stores ingredients in 20 numbered fields:
// strIngredient1..strIngredient20 and strMeasure1..strMeasure20.
// This turns them into one clean array, skipping the empty ones.
function getIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      ingredients.push({
        name: name.trim(),
        measure: measure ? measure.trim() : '',
      });
    }
  }
  return ingredients;
}

export default function DetailScreen({ route }) {
  const { id } = route.params; // the param sent from ListScreen
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadMeal() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/lookup.php?i=${id}`);
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const data = await response.json();
      if (!data.meals) {
        throw new Error('Meal not found');
      }
      setMeal(data.meals[0]);
    } catch (err) {
      console.log('Lookup failed:', err);
      setError('Couldn’t load this recipe. Check your connection, then try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMeal();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (error || !meal) {
    return (
      <View style={styles.centered}>
        <Text style={styles.messageTitle}>Recipe unavailable</Text>
        <Text style={styles.messageText}>{error}</Text>
        <Pressable
          style={styles.button}
          onPress={loadMeal}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  const ingredients = getIngredients(meal);
  const steps = (meal.strInstructions ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const tags = [meal.strCategory, meal.strArea].filter(Boolean);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Image
        source={{ uri: meal.strMealThumb }}
        style={styles.image}
        accessibilityLabel={`Photo of ${meal.strMeal}`}
      />

      <View style={styles.body}>
        <Text style={styles.title}>{meal.strMeal}</Text>

        <View style={styles.tagRow}>
          {tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Ingredients</Text>
        {ingredients.map((item, index) => (
          <View key={`${item.name}-${index}`} style={styles.ingredientRow}>
            <Text style={styles.ingredientName}>{item.name}</Text>
            <Text style={styles.ingredientMeasure}>{item.measure}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Instructions</Text>
        {steps.map((step, index) => (
          <Text key={index} style={styles.paragraph}>
            {step}
          </Text>
        ))}

        {meal.strYoutube ? (
          <Pressable
            style={styles.button}
            onPress={() => Linking.openURL(meal.strYoutube)}
            accessibilityRole="link"
          >
            <Text style={styles.buttonText}>Watch on YouTube</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 48,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.surface,
  },
  body: {
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.tag,
  },
  tagText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 28,
    marginBottom: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  ingredientName: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  ingredientMeasure: {
    fontSize: 16,
    color: colors.muted,
    marginLeft: 12,
    textAlign: 'right',
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    marginBottom: 12,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: colors.background,
  },
  messageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    alignSelf: 'center',
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: colors.accent,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
