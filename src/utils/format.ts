const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatPrice = (value: number) => usd.format(value);

/** Must match Order.TaxRate on the API — the cart preview and the charge are the same. */
export const TAX_RATE = 0.15;
