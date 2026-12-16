/*
 * Q Stamps product list
 * ---------------------
 * Every product below is a PLACEHOLDER. Replace each row with your real details.
 * For additional products, copy a complete { ... } row and put a comma between rows.
 * Upload actual product photos to assets/images/ and set image to that file path.
 * Keep the item code unique so customers can name the stamp they want.
 * Leave a field as "" (empty) to show it as "To be added" on the website.
 *
 *   name     Product name, e.g. "Self-Inking Stamp, Rectangle"
 *   category One of the category ids listed in QSTAMPS_CATEGORIES
 *   size     Stamp size, e.g. "38 x 14 mm"
 *   code     Your item code, e.g. "SI-001"
 *   price    Price exactly as it should appear, including the currency
 *   image    Photo path, e.g. "assets/images/si-001.jpg" (put the photo in assets/images/)
 */

window.QSTAMPS_CATEGORIES = [
    { id: "self-inking",  label: "Self-Inking Stamps" },
    { id: "pre-inked",    label: "Pre-Inked Stamps" },
    { id: "personalized", label: "Personalized Stamps" },
    { id: "custom-logo",  label: "Custom Logo Stamps" }
];

window.QSTAMPS_PRODUCTS = [
    { name: "", category: "self-inking",  size: "", code: "", price: "", image: "" },
    { name: "", category: "self-inking",  size: "", code: "", price: "", image: "" },
    { name: "", category: "pre-inked",    size: "", code: "", price: "", image: "" },
    { name: "", category: "pre-inked",    size: "", code: "", price: "", image: "" },
    { name: "", category: "personalized", size: "", code: "", price: "", image: "" },
    { name: "", category: "personalized", size: "", code: "", price: "", image: "" },
    { name: "", category: "custom-logo",  size: "", code: "", price: "", image: "" },
    { name: "", category: "custom-logo",  size: "", code: "", price: "", image: "" }
];
