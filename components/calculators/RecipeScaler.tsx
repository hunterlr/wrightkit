'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

interface Ingredient { name: string; amount: number; unit: string; }

export default function RecipeScaler({ lang, toolSlug: _t }: Props) {
  const [originalServings, setOriginalServings] = useState<number>(4);
  const [targetServings, setTargetServings] = useState<number>(2);
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { name: '', amount: 0, unit: 'g' },
  ]);

  const ratio = targetServings / originalServings;

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', amount: 0, unit: 'g' }]);
  };

  const removeIngredient = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const updateIngredient = (idx: number, field: keyof Ingredient, value: string | number) => {
    const updated = [...ingredients];
    (updated[idx] as any)[field] = value;
    setIngredients(updated);
  };

  const units = ['g', 'kg', 'ml', 'L', 'cup', 'tbsp', 'tsp', 'oz', 'lb', 'piece'];

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginTop: 0, marginBottom: 'var(--spacing-md)', fontSize: '1.25rem', fontWeight: 700 }}>
        {_(lang, 'Recipe Scaler')}
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Original Servings')}
          </label>
          <input type="number" min={1} value={originalServings} onChange={(e) => setOriginalServings(Math.max(1, Number(e.target.value)))} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Target Servings')}
          </label>
          <input type="number" min={1} value={targetServings} onChange={(e) => setTargetServings(Math.max(1, Number(e.target.value)))} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", boxSizing: 'border-box' }} />
        </div>
      </div>
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)' }}>
        {`Scale Ratio: ${ratio.toFixed(3)}x`}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        {/* data-recipe-row lets the 640px block in globals.css put the name on
            its own line; four columns inside a 310px card cut "Ingredient"
            down to "Ingre". */}
        {ingredients.map((ing, idx) => (
          <div key={idx} data-recipe-row style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 'var(--spacing-xs)', alignItems: 'center' }}>
            <input type="text" value={ing.name} onChange={(e) => updateIngredient(idx, 'name', e.target.value)} placeholder={_(lang, 'Ingredient')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", boxSizing: 'border-box' }} />
            <input type="number" step="0.1" value={ing.amount || ''} onChange={(e) => updateIngredient(idx, 'amount', parseFloat(e.target.value) || 0)} placeholder="0" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", boxSizing: 'border-box' }} />
            <select value={ing.unit} onChange={(e) => updateIngredient(idx, 'unit', e.target.value)} style={{ width: "100%", padding: "var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "0.875rem" }}>
              {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
            <button onClick={() => removeIngredient(idx)} style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}>
              ✕
            </button>
          </div>
        ))}
      </div>
      <button onClick={addIngredient} style={{ width: "100%", padding: "var(--spacing-sm)", background: "var(--color-bg)", color: "var(--color-primary)", border: "1px dashed var(--color-primary)", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600, marginBottom: 'var(--spacing-md)' }}>
        + {_(lang, 'Add Ingredient')}
      </button>
      {ingredients.some(i => i.name && i.amount > 0) && (
        <div style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', padding: 'var(--spacing-md)', background: 'var(--color-bg)' }}>
          <h4 style={{ marginTop: 0, fontSize: '1rem', color: 'var(--color-primary)' }}>{_(lang, 'Scaled Result')}</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {ingredients.filter(i => i.name && i.amount > 0).map((ing, idx) => (
              <li key={idx} style={{ padding: '4px 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.95rem' }}>
                <strong>{ing.name}:</strong> {(ing.amount * ratio).toFixed(1)} {ing.unit}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
