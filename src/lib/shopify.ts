import { createStorefrontApiClient } from '@shopify/storefront-api-client';

export type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  price: string;
  currencyCode: string;
  availableForSale: boolean;
  variantId: string;
};

type ShopifyImageNode = {
  url: string;
  altText: string | null;
};

type ShopifyVariantNode = {
  id: string;
  availableForSale: boolean;
  price: {
    amount: string;
    currencyCode: string;
  };
};

type ProductsResponse = {
  products: {
    nodes: {
      id: string;
      handle: string;
      title: string;
      description: string;
      images: {
        nodes: ShopifyImageNode[];
      };
      variants: {
        nodes: ShopifyVariantNode[];
      };
    }[];
  };
};

type CartCreateResponse = {
  cartCreate: {
    cart: {
      id: string;
      checkoutUrl: string;
    } | null;
    userErrors: {
      field: string[] | null;
      message: string;
    }[];
  };
};

const PRODUCTS_QUERY = `#graphql
  query StorefrontProducts($first: Int!) {
    products(first: $first, sortKey: BEST_SELLING) {
      nodes {
        id
        handle
        title
        description
        images(first: 1) {
          nodes {
            url
            altText
          }
        }
        variants(first: 1) {
          nodes {
            id
            availableForSale
            price {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

const CART_CREATE_MUTATION = `#graphql
  mutation StorefrontCartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const storeDomain = normalizeStoreDomain(process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN);
const publicAccessToken = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim();
const apiVersion = process.env.EXPO_PUBLIC_SHOPIFY_API_VERSION?.trim() || '2026-04';

export const shopifyConfig = {
  storeDomain,
  apiVersion,
  isConfigured: Boolean(storeDomain && publicAccessToken),
};

const client =
  storeDomain && publicAccessToken
    ? createStorefrontApiClient({
        storeDomain,
        apiVersion,
        publicAccessToken,
        clientName: 'expo-shopify-storefront-starter',
        retries: 2,
      })
    : null;

export async function fetchProducts(first = 8): Promise<ShopifyProduct[]> {
  if (!client) {
    throw new Error('Shopify Storefront API is not configured.');
  }

  const response = await client.request<ProductsResponse>(PRODUCTS_QUERY, {
    variables: { first },
  });

  if (response.errors) {
    throw new Error(response.errors.message ?? 'Shopify products request failed.');
  }

  return (
    response.data?.products.nodes
      .map((product) => {
        const image = product.images.nodes[0];
        const variant = product.variants.nodes[0];

        if (!variant) {
          return null;
        }

        return {
          id: product.id,
          handle: product.handle,
          title: product.title,
          description: product.description,
          imageUrl: image?.url ?? '',
          imageAlt: image?.altText ?? product.title,
          price: variant.price.amount,
          currencyCode: variant.price.currencyCode,
          availableForSale: variant.availableForSale,
          variantId: variant.id,
        };
      })
      .filter((product): product is ShopifyProduct => Boolean(product)) ?? []
  );
}

export async function createCheckout(
  lines: { merchandiseId: string; quantity: number }[],
): Promise<string> {
  if (!client) {
    throw new Error('Add Shopify Storefront credentials before checkout.');
  }

  const response = await client.request<CartCreateResponse>(CART_CREATE_MUTATION, {
    variables: { lines },
  });

  if (response.errors) {
    throw new Error(response.errors.message ?? 'Shopify cart request failed.');
  }

  const userError = response.data?.cartCreate.userErrors[0];
  if (userError) {
    throw new Error(userError.message);
  }

  const checkoutUrl = response.data?.cartCreate.cart?.checkoutUrl;
  if (!checkoutUrl) {
    throw new Error('Shopify did not return a checkout URL.');
  }

  return checkoutUrl;
}

export function formatMoney(amount: string, currencyCode: string) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return `${amount} ${currencyCode}`;
  }

  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currencyCode,
  }).format(value);
}

function normalizeStoreDomain(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  return value.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
}
