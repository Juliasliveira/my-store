import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getProductById } from '../services/api';

function traduzirEntrega(texto) {
  if (!texto) return texto;
  return texto
    .replace(/Ships in (\d+[-–]\d+) business days?/i, 'Entrega em $1 dias úteis')
    .replace(/Ships in (\d+) business days?/i, 'Entrega em $1 dias úteis')
    .replace(/Ships in (\d+[-–]\d+) days?/i, 'Entrega em $1 dias')
    .replace(/Ships in (\d+) days?/i, 'Entrega em $1 dias')
    .replace(/Ships in (\d+[-–]\d+) weeks?/i, 'Entrega em $1 semanas')
    .replace(/Ships in (\d+) weeks?/i, 'Entrega em $1 semanas')
    .replace(/Ships in (\d+) months?/i, 'Entrega em $1 mês')
    .replace(/Ships overnight/i, 'Entrega no dia seguinte')
    .replace(/Same day delivery/i, 'Entrega no mesmo dia');
}

function traduzirDevolucao(texto) {
  if (!texto) return texto;
  return texto
    .replace(/(\d+) days return policy/i, '$1 dias para devolução')
    .replace(/No return policy/i, 'Sem política de devolução')
    .replace(/(\d+) days free return/i, '$1 dias de devolução gratuita')
    .replace(/Free return/i, 'Devolução gratuita');
}

async function traduzirDescricao(texto) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `Traduza o texto abaixo para o português brasileiro. Responda APENAS com a tradução, sem explicações:\n\n${texto}`,
          },
        ],
      }),
    });
    const data = await response.json();
    return data.content[0].text;
  } catch (e) {
    return texto;
  }
}

export default function ProductDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { productId } = route.params;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [descricao, setDescricao] = useState('');
  const [traduzindo, setTraduzindo] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProductById(productId);
        setProduct(data);
        setTraduzindo(true);
        const desc = await traduzirDescricao(data.description);
        setDescricao(desc);
        setTraduzindo(false);
      } catch (err) {
        setError('Erro ao carregar o produto. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Carregando produto...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const discountedPrice = (
    product.price * (1 - product.discountPercentage / 100)
  ).toFixed(2);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Image
        source={{ uri: product.thumbnail }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{product.category}</Text>
          </View>
          {product.stock < 10 && (
            <View style={styles.stockBadge}>
              <Text style={styles.stockBadgeText}>Últimas unidades!</Text>
            </View>
          )}
        </View>

        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.brand}>Marca: {product.brand}</Text>

        <View style={styles.priceCard}>
          <Text style={styles.discountedPrice}>R$ {discountedPrice}</Text>
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{product.discountPercentage.toFixed(0)}% OFF
            </Text>
          </View>
          <Text style={styles.originalPrice}>
            De: R$ {product.price.toFixed(2)}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Descrição</Text>
        {traduzindo ? (
          <View style={styles.traduzindoRow}>
            <ActivityIndicator size="small" color="#4f46e5" />
            <Text style={styles.traduzindoText}>Traduzindo...</Text>
          </View>
        ) : (
          <Text style={styles.description}>{descricao}</Text>
        )}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Informações</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>⭐ Avaliação</Text>
          <Text style={styles.infoValue}>{product.rating} / 5</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>📦 Estoque</Text>
          <Text style={styles.infoValue}>{product.stock} unidades</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>🚚 Entrega</Text>
          <Text style={styles.infoValue}>{traduzirEntrega(product.shippingInformation)}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>🔄 Devolução</Text>
          <Text style={styles.infoValue}>{traduzirDevolucao(product.returnPolicy)}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f8',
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
  backBtn: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  image: {
    width: '100%',
    height: 280,
    backgroundColor: '#e5e7eb',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    padding: 20,
    paddingBottom: 40,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryBadgeText: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  stockBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  stockBadgeText: {
    color: '#d97706',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  brand: {
    fontSize: 13,
    color: '#888',
    marginBottom: 16,
  },
  priceCard: {
    backgroundColor: '#f5f3ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  discountedPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
  discountBadge: {
    backgroundColor: '#4f46e5',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  discountText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  originalPrice: {
    fontSize: 13,
    color: '#aaa',
    textDecorationLine: 'line-through',
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
  },
  traduzindoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  traduzindoText: {
    fontSize: 13,
    color: '#888',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#555',
  },
  infoValue: {
    fontSize: 14,
    color: '#1a1a2e',
    fontWeight: '500',
    maxWidth: '55%',
    textAlign: 'right',
  },
});