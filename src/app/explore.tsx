import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { CartLine, useCart } from '@/lib/cart-context';
import { createCheckout, formatMoney, shopifyConfig } from '@/lib/shopify';

export default function BagScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const cart = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const bottomPadding = insets.bottom + BottomTabInset + Spacing.five;

  async function handleCheckout() {
    if (!cart.lines.length) {
      return;
    }

    if (!shopifyConfig.isConfigured) {
      showMessage(
        'Shopify is not connected',
        'Add your test shop domain and Storefront access token to .env before checkout.',
      );
      return;
    }

    setIsCheckingOut(true);
    try {
      const checkoutUrl = await createCheckout(
        cart.lines.map((line) => ({
          merchandiseId: line.merchandiseId,
          quantity: line.quantity,
        })),
      );

      await openBrowserAsync(checkoutUrl, {
        presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
      });
    } catch (error) {
      showMessage('Checkout failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <ThemedView style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <ThemedText type="smallBold" style={styles.kicker}>
                BAG
              </ThemedText>
              <ThemedText type="subtitle">Checkout preview</ThemedText>
            </View>
            <View style={[styles.countBadge, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">{cart.itemCount} items</ThemedText>
            </View>
          </View>

          <View style={[styles.summaryBand, { backgroundColor: theme.backgroundElement }]}>
            <View>
              <ThemedText type="small" themeColor="textSecondary">
                Subtotal
              </ThemedText>
              <ThemedText type="title" style={styles.subtotal}>
                {cart.subtotal}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={!cart.lines.length || isCheckingOut}
              onPress={handleCheckout}
              style={({ pressed }) => [
                styles.checkoutButton,
                {
                  backgroundColor:
                    cart.lines.length && !isCheckingOut ? theme.text : theme.backgroundSelected,
                },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                tintColor={theme.background}
                name={{ ios: 'arrow.up.right', android: 'open_in_new' }}
                size={15}
              />
              <ThemedText type="smallBold" style={{ color: theme.background }}>
                {isCheckingOut ? 'Opening' : 'Checkout'}
              </ThemedText>
            </Pressable>
          </View>

          {cart.lines.length ? (
            <View style={styles.lines}>
              {cart.lines.map((line) => (
                <BagLine key={line.merchandiseId} line={line} />
              ))}
            </View>
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                tintColor={theme.text}
                name={{ ios: 'bag.fill', android: 'shopping_bag' }}
                size={28}
              />
              <ThemedText type="smallBold">Your bag is empty</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyCopy}>
                Add products from the Shop tab to test the cart flow before connecting your Shopify
                test shop.
              </ThemedText>
            </View>
          )}

          <View style={styles.setupBlock}>
            <ThemedText type="smallBold">Shopify setup</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Use a public Storefront access token, not an Admin API token. Expo will inline
              variables prefixed with EXPO_PUBLIC_ into the app bundle.
            </ThemedText>
            <View style={[styles.envBox, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="code">EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN</ThemedText>
              <ThemedText type="code">EXPO_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN</ThemedText>
              <ThemedText type="code">EXPO_PUBLIC_SHOPIFY_API_VERSION</ThemedText>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function BagLine({ line }: { line: CartLine }) {
  const theme = useTheme();
  const cart = useCart();

  return (
    <View style={[styles.line, { backgroundColor: theme.backgroundElement }]}>
      <Image
        source={{ uri: line.imageUrl }}
        accessibilityLabel={line.title}
        contentFit="cover"
        transition={250}
        style={styles.lineImage}
      />
      <View style={styles.lineBody}>
        <ThemedText type="smallBold" numberOfLines={2}>
          {line.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {formatMoney(line.price, line.currencyCode)}
        </ThemedText>
        <View style={styles.quantityRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => cart.updateQuantity(line.merchandiseId, line.quantity - 1)}
            style={[styles.quantityButton, { backgroundColor: theme.background }]}>
            <SymbolView
              tintColor={theme.text}
              name={{ ios: 'minus', android: 'remove' }}
              size={12}
            />
          </Pressable>
          <ThemedText type="smallBold" style={styles.quantityText}>
            {line.quantity}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => cart.updateQuantity(line.merchandiseId, line.quantity + 1)}
            style={[styles.quantityButton, { backgroundColor: theme.background }]}>
            <SymbolView
              tintColor={theme.text}
              name={{ ios: 'plus', android: 'add' }}
              size={12}
            />
          </Pressable>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => cart.removeLine(line.merchandiseId)}
        style={styles.removeButton}>
        <SymbolView
          tintColor={theme.text}
          name={{ ios: 'xmark', android: 'close' }}
          size={14}
        />
      </Pressable>
    </View>
  );
}

function showMessage(title: string, message: string) {
  Alert.alert(title, message);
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kicker: {
    color: '#247A4D',
  },
  countBadge: {
    borderRadius: 8,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  summaryBand: {
    borderRadius: 8,
    gap: Spacing.four,
    padding: Spacing.four,
  },
  subtotal: {
    fontSize: 42,
  },
  checkoutButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 8,
    flexDirection: 'row',
    gap: Spacing.two,
    minHeight: 48,
    paddingHorizontal: Spacing.four,
  },
  lines: {
    gap: Spacing.three,
  },
  line: {
    borderRadius: 8,
    flexDirection: 'row',
    gap: Spacing.three,
    minHeight: 132,
    overflow: 'hidden',
    padding: Spacing.two,
  },
  lineImage: {
    borderRadius: 6,
    width: 116,
  },
  lineBody: {
    flex: 1,
    gap: Spacing.one,
    justifyContent: 'center',
  },
  quantityRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  quantityButton: {
    alignItems: 'center',
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  quantityText: {
    minWidth: 20,
    textAlign: 'center',
  },
  removeButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  emptyState: {
    alignItems: 'center',
    borderRadius: 8,
    gap: Spacing.two,
    padding: Spacing.five,
  },
  emptyCopy: {
    maxWidth: 360,
    textAlign: 'center',
  },
  setupBlock: {
    gap: Spacing.two,
  },
  envBox: {
    borderRadius: 8,
    gap: Spacing.two,
    padding: Spacing.three,
  },
  pressed: {
    opacity: 0.72,
  },
});
