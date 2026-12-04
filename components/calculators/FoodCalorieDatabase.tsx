'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import { CopyButton, ResultActions } from './ResultActions';

interface Props { lang: string; toolSlug: string; }

interface FoodItem {
  name: string;
  nameZh: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: string;
}

const foods: FoodItem[] = [
  { name: 'Rice (cooked)', nameZh: '米饭（熟）', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, category: 'Grains' },
  { name: 'Roti (whole wheat)', nameZh: '全麦饼', calories: 120, protein: 3.5, carbs: 25, fat: 1.5, category: 'Grains' },
  { name: 'Bread (white)', nameZh: '白面包', calories: 265, protein: 9, carbs: 49, fat: 3.2, category: 'Grains' },
  { name: 'Dal (cooked)', nameZh: '豆汤（熟）', calories: 116, protein: 9, carbs: 20, fat: 0.4, category: 'Legumes' },
  { name: 'Paneer', nameZh: '印度奶酪', calories: 265, protein: 18, carbs: 1.2, fat: 21, category: 'Dairy' },
  { name: 'Milk (whole)', nameZh: '全脂牛奶', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, category: 'Dairy' },
  { name: 'Yogurt (plain)', nameZh: '原味酸奶', calories: 59, protein: 3.5, carbs: 5, fat: 3.3, category: 'Dairy' },
  { name: 'Chicken breast', nameZh: '鸡胸肉', calories: 165, protein: 31, carbs: 0, fat: 3.6, category: 'Meat' },
  { name: 'Egg (boiled)', nameZh: '煮鸡蛋', calories: 155, protein: 13, carbs: 1.1, fat: 11, category: 'Meat' },
  { name: 'Fish (salmon)', nameZh: '三文鱼', calories: 208, protein: 20, carbs: 0, fat: 13, category: 'Meat' },
  { name: 'Mutton', nameZh: '羊肉', calories: 294, protein: 25, carbs: 0, fat: 21, category: 'Meat' },
  { name: 'Samosa (fried)', nameZh: '炸萨摩萨', calories: 175, protein: 3, carbs: 20, fat: 9, category: 'Snacks' },
  { name: 'Biryani', nameZh: '印度香饭', calories: 230, protein: 8, carbs: 35, fat: 6, category: 'Dishes' },
  { name: 'Curry (chicken)', nameZh: '咖喱鸡', calories: 220, protein: 18, carbs: 8, fat: 12, category: 'Dishes' },
  { name: 'Chapati', nameZh: '薄饼', calories: 140, protein: 4, carbs: 28, fat: 1.5, category: 'Grains' },
  { name: 'Idli', nameZh: '蒸米糕', calories: 58, protein: 2, carbs: 12, fat: 0.5, category: 'Dishes' },
  { name: 'Dosa', nameZh: '薄饼卷', calories: 168, protein: 4, carbs: 28, fat: 5, category: 'Dishes' },
  { name: 'Apple', nameZh: '苹果', calories: 52, protein: 0.3, carbs: 14, fat: 0.2, category: 'Fruits' },
  { name: 'Banana', nameZh: '香蕉', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, category: 'Fruits' },
  { name: 'Mango', nameZh: '芒果', calories: 60, protein: 0.8, carbs: 15, fat: 0.4, category: 'Fruits' },
  { name: 'Orange', nameZh: '橙子', calories: 47, protein: 0.9, carbs: 12, fat: 0.1, category: 'Fruits' },
  { name: 'Grapes', nameZh: '葡萄', calories: 69, protein: 0.7, carbs: 18, fat: 0.2, category: 'Fruits' },
  { name: 'Potato', nameZh: '土豆', calories: 77, protein: 2, carbs: 17, fat: 0.1, category: 'Vegetables' },
  { name: 'Tomato', nameZh: '番茄', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, category: 'Vegetables' },
  { name: 'Onion', nameZh: '洋葱', calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, category: 'Vegetables' },
  { name: 'Spinach', nameZh: '菠菜', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, category: 'Vegetables' },
  { name: 'Cauliflower', nameZh: '花椰菜', calories: 25, protein: 1.9, carbs: 5, fat: 0.3, category: 'Vegetables' },
  { name: 'Carrot', nameZh: '胡萝卜', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, category: 'Vegetables' },
  { name: 'Coconut', nameZh: '椰子', calories: 354, protein: 3.3, carbs: 15, fat: 33, category: 'Other' },
  { name: 'Almonds', nameZh: '杏仁', calories: 579, protein: 21, carbs: 22, fat: 50, category: 'Nuts' },
  { name: 'Cashews', nameZh: '腰果', calories: 553, protein: 18, carbs: 30, fat: 44, category: 'Nuts' },
  { name: 'Peanuts', nameZh: '花生', calories: 567, protein: 26, carbs: 16, fat: 49, category: 'Nuts' },
  { name: 'Butter', nameZh: '黄油', calories: 717, protein: 0.9, carbs: 0.1, fat: 81, category: 'Dairy' },
  { name: 'Cheese', nameZh: '奶酪', calories: 403, protein: 25, carbs: 1.3, fat: 33, category: 'Dairy' },
  { name: 'Honey', nameZh: '蜂蜜', calories: 304, protein: 0.3, carbs: 82, fat: 0, category: 'Other' },
  { name: 'Sugar', nameZh: '糖', calories: 387, protein: 0, carbs: 100, fat: 0, category: 'Other' },
  { name: 'Tea (no sugar)', nameZh: '茶（无糖）', calories: 1, protein: 0, carbs: 0.3, fat: 0, category: 'Beverages' },
  { name: 'Coffee (black)', nameZh: '黑咖啡', calories: 2, protein: 0.3, carbs: 0, fat: 0, category: 'Beverages' },
  { name: 'Mango lassi', nameZh: '芒果奶昔', calories: 150, protein: 4, carbs: 25, fat: 3, category: 'Beverages' },
];

export default function FoodCalorieDatabase({ lang, toolSlug: _t }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState('100');
  const isZh = lang === 'zh';
  const categories = ['all', ...Array.from(new Set(foods.map(f => f.category)))];

  const filtered = foods.filter(f => {
    const matchSearch = search === '' ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.nameZh.includes(search);
    const matchCat = selectedCategory === 'all' || f.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const q = parseFloat(quantity) / 100 || 1;

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Food Calorie Database') }</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        <input type="text" placeholder={ _(lang, 'Search food...') } value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, minWidth: 150, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem' }} />
        <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem' }}>
          <option value="all">{ _(lang, 'All Categories') }</option>
          {categories.filter(c => c !== 'all').map(cat => (<option key={cat} value={cat}>{cat}</option>))}
        </select>
      </div>
      {selectedFood ? (
        <div style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
            <strong style={{ fontSize: '1.1rem' }}>{isZh ? selectedFood.nameZh : selectedFood.name}</strong>
            <button onClick={() => setSelectedFood(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--color-text-muted)' }}>×</button>
          </div>
          <div style={{ marginBottom: 'var(--spacing-sm)' }}>
            <label style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Portion (grams)') }</label>
            <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem' }} />
            <input type="range" min="10" max="500" step="10" value={Math.min(500, Math.max(10, Number(quantity) || 100))} onChange={e => setQuantity(e.target.value)} aria-label={_(lang, 'Portion (grams)')} style={{ width: '100%', marginTop: 'var(--spacing-xs)', accentColor: 'var(--color-primary)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-sm)', textAlign: 'center' }}>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary)' }}>{Math.round(selectedFood.calories * q)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Calories') }</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{(selectedFood.protein * q).toFixed(1)}g</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Protein') }</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-accent)' }}>{(selectedFood.carbs * q).toFixed(1)}g</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Carbs') }</div>
            </div>
            <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-card-bg)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-error)' }}>{(selectedFood.fat * q).toFixed(1)}g</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Fat') }</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ maxHeight: 400, overflowY: 'auto', display: 'grid', gap: '2px' }}>
          {filtered.map((food, i) => (
            <div key={i} onClick={() => { setSelectedFood(food); setQuantity('100'); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--spacing-sm) var(--spacing-md)', background: i % 2 === 0 ? 'var(--color-bg)' : 'transparent', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
              <span style={{ fontSize: '0.9rem' }}>{isZh ? food.nameZh : food.name}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{food.calories} { _(lang, 'cal/100g') }</span>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              { _(lang, 'No matching foods found') }
            </div>
          )}
        </div>
      )}
      <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
        {filtered.length} { _(lang, 'foods') } · { _(lang, 'Values are estimates per 100g') }
      </div>
    </div>
  );
}