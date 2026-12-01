import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors } from '../theme';

const API_URL = 'https://www.themealdb.com/api/json/v1/1';

export default function ListScreen({ navigation }) {
  const [query, setQuery] = useState('chicken'); // what's typed in the field
  const [searchedTerm, setSearchedTerm] = useState(''); // what was last searched
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function searchMeals(term) {
    const trimmed = term.trim();

    // Empty field: clear the list and show the "find a recipe" hint
    if (!trimmed) {
      setMeals([]);
      setSearchedTerm('');
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setSearchedTerm(trimmed);

    try {
      // The "s" URL param is TheMealDB's search-by-name parameter
      const response = await fetch(
        `${API_URL}/search.php?s=${encodeURIComponent(trimmed)}`
      );
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }
      const data = await response.json();
      // TheMealDB returns { meals: null } when nothing matches
      setMeals(data.meals ?? []);
    } catch (err) {
      console.log('Search failed:', err);
      setMeals([]);
      setError('Couldn’t reach TheMealDB. Check your connection, then try again.');
    } finally {
      setLoading(false);
    }
  }

  // Show some results as soon as the screen opens
  useEffect(() => {
    searchMeals('chicken');
  }, []);

  function renderMeal({ item }) {
    const meta = [item.strCategory, item.strArea].filter(Boolean).join(', ');

    return (
      <Pressable
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        // Stack navigation with params: send the id (and name for the header)
        onPress={() =>
          navigation.navigate('Detail', { id: item.idMeal, name: item.strMeal })
        }
        accessibilityRole="button"
        accessibilityLabel={`Open recipe for ${item.strMeal}`}
      >
        <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
        <View style={styles.rowText}>
          <Text style={styles.mealName} numberOfLines={2}>
            {item.strMeal}
          </Text>
          {meta ? <Text style={styles.mealMeta}>{meta}</Text> : null}
        </View>
      </Pressable>
    );
  }

  function renderEmpty() {
    if (!searchedTerm) {
      return (
        <View style={styles.centered}>
          <Text style={styles.messageTitle}>Find a recipe</Text>
          <Text style={styles.messageText}>
            Type a dish name above, then press search.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.centered}>
        <Text style={styles.messageTitle}>No recipes for “{searchedTerm}”</Text>
        <Text style={styles.messageText}>
          Check the spelling, or try a broader word like curry, soup or cake.
        </Text>
      </View>
    );
  }

  function renderContent() {
    if (loading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.messageTitle}>Search failed</Text>
          <Text style={styles.messageText}>{error}</Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => searchMeals(query)}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }

    return (
      <FlatList
        data={meals}
        keyExtractor={(item) => item.idMeal}
        renderItem={renderMeal}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={meals.length === 0 ? styles.emptyContainer : null}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => searchMeals(query)}
          placeholder="Search recipes, e.g. curry"
          placeholderTextColor={colors.muted}
          keyboardType="default" // plain text keyboard suits dish names
          returnKeyType="search" // the enter key reads "Search"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing" // iOS clear (x) button
          accessibilityLabel="Search recipes"
        />
      </View>
      {renderContent()}
    </View>
  );
}

const THUMB_SIZE = 72;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowPressed: {
    backgroundColor: colors.pressed,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  rowText: {
    flex: 1,
    marginLeft: 14,
  },
  mealName: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  mealMeta: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 16 + THUMB_SIZE + 14,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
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
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: colors.accent,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
