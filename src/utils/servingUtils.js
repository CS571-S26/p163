const FRACTIONS = {
  "1/8": 0.125, "1/4": 0.25, "1/3": 0.333, "1/2": 0.5,
  "2/3": 0.667, "3/4": 0.75, "7/8": 0.875,
};

function parseFraction(s) {
  if (FRACTIONS[s]) return FRACTIONS[s];
  const parts = s.split(" ");
  if (parts.length === 2 && FRACTIONS[parts[1]]) {
    return parseFloat(parts[0]) + FRACTIONS[parts[1]];
  }
  return parseFloat(s);
}

export function parseIngredientLine(line) {
  const trimmed = line.trim();
  const match = trimmed.match(/^([\d\s./]+)\s*([a-zA-Z]+\.?\s+)?(.+)$/);
  if (!match) return { quantity: NaN, unit: "", name: trimmed };

  const rawQty = match[1].trim();
  const unit = (match[2] || "").trim();
  const name = match[3].trim();

  const quantity = isNaN(parseFraction(rawQty)) ? NaN : parseFraction(rawQty);
  return { quantity, unit, name };
}

function formatQuantity(n) {
  if (Number.isInteger(n)) return String(n);
  const entries = Object.entries(FRACTIONS);
  for (const [frac, val] of entries) {
    if (Math.abs(n - val) < 0.01) return frac;
  }
  const whole = Math.floor(n);
  const remainder = n - whole;
  for (const [frac, val] of entries) {
    if (Math.abs(remainder - val) < 0.01) {
      return whole === 0 ? frac : `${whole} ${frac}`;
    }
  }
  return n.toFixed(1);
}


export function scaleIngredientLine(line, multiplier) {
  if (multiplier === 1) return line;

  const { quantity, unit, name } = parseIngredientLine(line);
  if (isNaN(quantity)) return line; 

  const newQty = quantity * multiplier;
  const qtyStr = formatQuantity(newQty);
  return unit ? `${qtyStr} ${unit} ${name}` : `${qtyStr} ${name}`;
}
export function scaleIngredients(ingredientsText, originalServings, newServings) {
  if (!originalServings || originalServings <= 0) return ingredientsText;
  const multiplier = newServings / originalServings;
  if (multiplier === 1) return ingredientsText;

  const lines = ingredientsText.split(",").map((s) => s.trim()).filter(Boolean);
  return lines.map((line) => scaleIngredientLine(line, multiplier)).join(", ");
}