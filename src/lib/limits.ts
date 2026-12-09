// Sepet ve sipariş sınırları. Hem tarayıcıda (sepet) hem sunucuda (sipariş doğrulama) kullanılır;
// bu yüzden ayrı dosyada ve bağımlılıksız (zod gibi kütüphaneler tarayıcı paketine girmesin).

/** Bir sepet satırında (ürün × yaş) en fazla adet */
export const MAX_LINE_QUANTITY = 1000

/** Sepette en fazla satır */
export const MAX_LINES = 100
