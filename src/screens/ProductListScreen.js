import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { clearUser } from '../store/userSlice';
import { getProductsByCategory } from '../services/api';
import ProductCard from '../components/ProductCard';

const MALE_CATEGORIES = [
  { key: 'mens-shirts', label: 'Camisas' },
  { key: 'mens-shoes', label: 'Sapatos' },
  { key: 'mens-watches', label: 'Relógios' },
];

const FEMALE_CATEGORIES = [
  { key: 'womens-bags', label: 'Bolsas' },
  { key: 'womens-dresses', label: 'Vestidos' },
  { key: 'womens-jewellery', label: 'Joias' },
  { key: 'womens-shoes', label: 'Sapatos' },
];

export default function ProductListScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const user = useSelector((state) => state.user.data);

  const [gender, setGender] = useState('male'); // 'male' | 'female'
  const [selectedCategory, setSelectedCategory] = useState(MALE_CATEGORIES[0].key);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = gender === 'male' ? MALE_CATEGORIES : FEMALE_CATEGORIES;

  const fetchProducts = useCallback(async (category) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProductsByCategory(category);
      setProducts(data);
    } catch (err) {
      setError('Erro ao carregar produtos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(selectedCategory);
  }, [selectedCategory, fetchProducts]);

  const handleGenderChange = (g) => {
    setGender(g);
    const firstCat = g === 'male' ? MALE_CATEGORIES[0].key : FEMALE_CATEGORIES[0].key;
    setSelectedCategory(firstCat);
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => dispatch(clearUser()) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🛍️ MyStore</Text>
          <Text style={styles.headerSub}>Olá, {user?.email?.split('@')[0]}!</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Gender Tabs */}
      <View style={styles.genderTabs}>
        <TouchableOpacity
          style={[styles.genderTab, gender === 'male' && styles.genderTabActive]}
          onPress={() => handleGenderChange('male')}
        >
          <Text style={[styles.genderTabText, gender === 'male' && styles.genderTabTextActive]}>
            👔 Masculino
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.genderTab, gender === 'female' && styles.genderTabActive]}
          onPress={() => handleGenderChange('female')}
        >
          <Text style={[styles.genderTabText, gender === 'female' && styles.genderTabTextActive]}>
            👗 Feminino
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.catChip, selectedCategory === cat.key && styles.catChipActive]}
            onPress={() => setSelectedCategory(cat.key)}
          >
            <Text
              style={[styles.catChipText, selectedCategory === cat.key && styles.catChipTextActive]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Product List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.loadingText}>Carregando produtos...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchProducts(selectedCategory)}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
  },
  header: {
    backgroundColor: '#4f46e5',
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSub: {
    fontSize: 13,
    color: '#c7d2fe',
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  genderTabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  genderTab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  genderTabActive: {
    borderBottomWidth: 3,
    borderBottomColor: '#4f46e5',
  },
  genderTabText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  genderTabTextActive: {
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  categoryScroll: {
    backgroundColor: '#fff',
    maxHeight: 56,
  },
  categoryContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: '#4f46e5',
  },
  catChipText: {
    fontSize: 13,
    color: '#555',
  },
  catChipTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  list: {
    paddingVertical: 12,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});