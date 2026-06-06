import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCart } from '@/lib/cart-context';
import { mockProducts } from '@/lib/mock-products';
import { fetchProducts, formatMoney, shopifyConfig, type ShopifyProduct } from '@/lib/shopify';

const filters = ['Featured', 'Outerwear', 'Home', 'Travel'];

export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const cart = useCart();
  const [products, setProducts] = useState<ShopifyProduct[]>(mockProducts);
  const [status, setStatus] = useState<'loading' | 'ready' | 'demo' | 'error'>(
    shopifyConfig.isConfigured ? 'loading' : 'demo',
  );
  const [selectedFilter, setSelectedFilter] = useState(filters[0]);

  useEffect(() => {
    let isMounted = true;

    if (!shopifyConfig.isConfigured) {
      return;
    }

    fetchProducts()
      .then((storeProducts) => {
        if (!isMounted) {
          return;
        }

        if (storeProducts.length > 0) {
          setProducts(storeProducts);
          setStatus('ready');
        } else {
          setStatus('demo');
        }
      })
      .catch(() => {
        if (isMounted) {
          setStatus('error');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const heroProduct = products[0] ?? mockProducts[0];
  const productRows = useMemo(() => products.slice(1), [products]);
  const bottomPadding = insets.bottom + BottomTabInset + Spacing.five;

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <View>
              <ThemedText type="smallBold" style={styles.kicker}>
                EDITION 01
              </ThemedText>
              <ThemedText type="subtitle" style={styles.brand}>
                Northline Goods
              </ThemedText>
            </View>
            <View style={[styles.bagBadge, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                tintColor={theme.text}
                name={{ ios: 'bag.fill', android: 'shopping_bag' }}
                size={18}
              />
              <ThemedText type="smallBold">{cart.itemCount}</ThemedText>
            </View>
          </View>

          <View style={styles.hero}>
            <Image
              source={{ uri: heroProduct.imageUrl }}
              accessibilityLabel={heroProduct.imageAlt}
              contentFit="cover"
              transition={250}
              style={styles.heroImage}
            />
            <View style={styles.heroOverlay}>
              <View style={styles.heroTextBlock}>
                <ThemedText type="smallBold" style={styles.heroEyebrow}>
                  DROP READY
                </ThemedText>
                <ThemedText type="title" style={styles.heroTitle}>
                  {heroProduct.title}
                </ThemedText>
                <ThemedText type="small" style={styles.heroDescription}>
                  {heroProduct.description}
                </ThemedText>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => cart.addProduct(heroProduct)}
                style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}>
                <ThemedText type="smallBold" style={styles.heroButtonText}>
                  Add {formatMoney(heroProduct.price, heroProduct.currencyCode)}
                </ThemedText>
              </Pressable>
            </View>
          </View>

          <View style={styles.statusRow}>
            {status === 'loading' ? (
              <ActivityIndicator color={theme.text} />
            ) : (
              <View style={[styles.statusDot, { backgroundColor: status === 'ready' ? '#247A4D' : '#B86221' }]} />
            )}
            <ThemedText type="small" themeColor="textSecondary">
              {status === 'ready'
                ? `Live Shopify catalog: ${shopifyConfig.storeDomain}`
                : status === 'loading'
                  ? 'Loading Shopify products'
                  : 'Demo catalog active until Shopify env values are set'}
            </ThemedText>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {filters.map((filter) => {
              const isSelected = selectedFilter === filter;

              return (
                <Pressable
                  accessibilityRole="button"
                  key={filter}
                  onPress={() => setSelectedFilter(filter)}
                  style={[
                    styles.filterButton,
                    {
                      backgroundColor: isSelected ? theme.text : theme.backgroundElement,
                    },
                  ]}>
                  <ThemedText
                    type="smallBold"
                    style={{ color: isSelected ? theme.background : theme.text }}>
                    {filter}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Shop the edit</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {products.length} pieces
            </ThemedText>
          </View>

          <View style={styles.productGrid}>
            {productRows.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={() => cart.addProduct(product)} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function ProductCard({ product, onAdd }: { product: ShopifyProduct; onAdd: () => void }) {
  const theme = useTheme();

  return (
    <View style={[styles.productCard, { backgroundColor: theme.backgroundElement }]}>
      <Image
        source={{ uri: product.imageUrl }}
        accessibilityLabel={product.imageAlt}
        contentFit="cover"
        transition={250}
        style={styles.productImage}
      />
      <View style={styles.productBody}>
        <View style={styles.productHeader}>
          <ThemedText type="smallBold" numberOfLines={2} style={styles.productTitle}>
            {product.title}
          </ThemedText>
          <ThemedText type="smallBold">
            {formatMoney(product.price, product.currencyCode)}
          </ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
          {product.description}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          disabled={!product.availableForSale}
          onPress={onAdd}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: product.availableForSale ? theme.text : theme.backgroundSelected },
            pressed && styles.pressed,
          ]}>
          <SymbolView
            tintColor={theme.background}
            name={{ ios: 'plus', android: 'add' }}
            size={14}
          />
          <ThemedText type="smallBold" style={{ color: theme.background }}>
            {product.availableForSale ? 'Add' : 'Sold out'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    width: '100%',
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kicker: {
    color: '#B86221',
  },
  brand: {
    lineHeight: 36,
  },
  bagBadge: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    gap: Spacing.two,
    minHeight: 44,
    paddingHorizontal: Spacing.three,
  },
  hero: {
    aspectRatio: 0.86,
    borderRadius: 8,
    overflow: 'hidden',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
    padding: Spacing.four,
  },
  heroTextBlock: {
    maxWidth: 520,
  },
  heroEyebrow: {
    color: '#F6C56F',
  },
  heroTitle: {
    color: '#FFFFFF',
    maxWidth: 460,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 10,
  },
  heroDescription: {
    color: '#FFFFFF',
    marginTop: Spacing.two,
    maxWidth: 420,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  heroButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  heroButtonText: {
    color: '#111111',
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  statusDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  filterRow: {
    gap: Spacing.two,
  },
  filterButton: {
    borderRadius: 8,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  sectionHeader: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  productGrid: {
    gap: Spacing.three,
  },
  productCard: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  productImage: {
    aspectRatio: 1.18,
    width: '100%',
  },
  productBody: {
    gap: Spacing.two,
    padding: Spacing.three,
  },
  productHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  productTitle: {
    flex: 1,
  },
  addButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    flexDirection: 'row',
    gap: Spacing.one,
    minHeight: 38,
    paddingHorizontal: Spacing.three,
  },
  pressed: {
    opacity: 0.72,
  },
});
