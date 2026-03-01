import { Metadata } from "next";
import { notFound } from "next/navigation";
import PDPClient from "./PDPClient";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function fetchProduct(slug: string) {
  try {
    const { getProductBySlug } = await import("@/data/products");
    return getProductBySlug(slug);
  } catch {
    return null;
  }
}

async function fetchRelated(productId: number, category: string) {
  try {
    const { getRelatedProducts } = await import("@/data/products");
    return getRelatedProducts(productId, category);
  } catch {
    return [];
  }
}

async function fetchReviews(productId: number) {
  try {
    const { getReviewsByProductId, getAverageRating } = await import("@/data/reviews");
    const reviews = getReviewsByProductId(productId);
    const averageRating = getAverageRating(productId);
    return { reviews, averageRating };
  } catch {
    return { reviews: [], averageRating: 0 };
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) {
    return { title: "Product Not Found | Acrylic Aura" };
  }

  return {
    title: `${product.name} | Acrylic Aura`,
    description: product.description ?? `Buy ${product.name} at Acrylic Aura. Handcrafted acrylic earrings made with love in Surat, India.`,
    openGraph: {
      title: product.name,
      description: product.description ?? "",
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, { reviews, averageRating }] = await Promise.all([
    fetchRelated(product.id, product.category ?? ""),
    fetchReviews(product.id),
  ]);

  return (
    <PDPClient
      product={product}
      relatedProducts={relatedProducts}
      reviews={reviews}
      averageRating={averageRating}
    />
  );
}
