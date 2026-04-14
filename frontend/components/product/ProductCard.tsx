'use client';
import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useCartStore, useWishlistStore } from '@/store';
import type { Product } from '@/types';
import toast from 'react-hot-toast';

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCartStore();
  const { toggle, has } = useWishlistStore();
  const isWishlisted = has(product._id);
  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addItem(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggle(product._id);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <Link href={`/product/${product.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
      <div className="card-hover" style={{ background: '#FDF9F5', cursor: 'pointer', opacity: isOutOfStock ? 0.75 : 1 }}>

        {/* Image */}
        <div className="img-zoom" style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden' }}>
          <img
            src={product.images[0]?.url || '/placeholder.jpg'}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: isOutOfStock ? 'grayscale(30%)' : 'none' }}
          />

          {/* Badges */}
          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {isOutOfStock && (
              <span style={{ background: '#2C2416', color: '#FAF7F2', fontSize: '0.62rem', letterSpacing: '0.12em', padding: '3px 9px', fontFamily: 'Jost, sans-serif' }}>
                SOLD OUT
              </span>
            )}
            {!isOutOfStock && discount > 0 && (
              <span style={{ background: '#4A3728', color: '#FAF7F2', fontSize: '0.62rem', letterSpacing: '0.1em', padding: '3px 9px', fontFamily: 'Jost, sans-serif' }}>
                -{discount}%
              </span>
            )}
            {!isOutOfStock && isLowStock && (
              <span style={{ background: '#C9A96E', color: '#fff', fontSize: '0.62rem', letterSpacing: '0.1em', padding: '3px 9px', fontFamily: 'Jost, sans-serif' }}>
                ONLY {product.stock} LEFT
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            style={{ position: 'absolute', top: '12px', right: '12px', width: '34px', height: '34px', background: 'rgba(253,249,245,0.92)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Heart size={16} fill={isWishlisted ? '#C9A96E' : 'none'} stroke={isWishlisted ? '#C9A96E' : '#4A3728'} />
          </button>

          {/* Add to cart overlay */}
          {!isOutOfStock && (
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px', background: 'linear-gradient(to top, rgba(44,36,22,0.7), transparent)', transform: 'translateY(100%)', transition: 'transform 0.3s ease' }}
              className="product-actions">
              <button
                onClick={handleAddToCart}
                style={{ width: '100%', padding: '10px', background: '#FAF7F2', color: '#2C2416', border: 'none', cursor: 'pointer', fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <ShoppingBag size={13} /> Add to Cart
              </button>
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ padding: '14px 4px' }}>
          <p style={{ fontSize: '0.62rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8B7355', marginBottom: '5px', fontFamily: 'Jost, sans-serif' }}>
            {product.category}
          </p>
          <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontWeight: 400, color: '#2C2416', marginBottom: '6px', lineHeight: 1.3 }}>
            {product.name}
          </h3>
          {product.shortDescription && (
            <p style={{ fontSize: '0.73rem', color: '#8B7355', marginBottom: '8px', fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>
              {product.shortDescription}
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '7px' }}>
              {isOutOfStock ? (
                <span style={{ fontSize: '0.78rem', color: '#C4B5A5', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Sold Out</span>
              ) : (
                <>
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', color: '#2C2416' }}>
                    EGP {product.price.toLocaleString()}
                  </span>
                  {product.comparePrice && (
                    <span style={{ fontSize: '0.78rem', color: '#C4B5A5', textDecoration: 'line-through', fontFamily: 'Jost, sans-serif' }}>
                      {product.comparePrice.toLocaleString()}
                    </span>
                  )}
                </>
              )}
            </div>
            {product.averageRating > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Star size={11} fill="#C9A96E" stroke="none" />
                <span style={{ fontSize: '0.68rem', color: '#8B7355', fontFamily: 'Jost, sans-serif' }}>{product.averageRating.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
