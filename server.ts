import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  UserRole, User, MenuItem, Order, OrderStatus, 
  Reservation, TableItem, InventoryItem, Review, Coupon 
} from "./src/types";

const app = express();
const PORT = Number(process.env.PORT) || 8050;

app.use(express.json());

// Path to file-based persistent DB
const DB_FILE = path.join(process.cwd(), "server_db.json");

// Helper to load/save database state
interface DbSchema {
  users: User[];
  menu: MenuItem[];
  orders: Order[];
  reservations: Reservation[];
  tables: TableItem[];
  inventory: InventoryItem[];
  reviews: Review[];
  coupons: Coupon[];
}

const defaultMenu: MenuItem[] = [
  {
    id: "m1",
    name: "Smoky BBQ Burger",
    description: "Juicy grilled beef, caramelized onions, cheddar, and house sauce.",
    price: 12.90,
    category: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 12,
    salesCount: 145
  },
  {
    id: "m2",
    name: "Garden Pizza",
    description: "Stone-baked crust layered with tomato, basil, mozzarella, and roasted vegetables.",
    price: 13.40,
    category: "Pizzas",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 15,
    salesCount: 112
  },
  {
    id: "m3",
    name: "Spicy Chicken Wrap",
    description: "Grilled chicken, lettuce, pickles, and spicy aioli wrapped in warm flatbread.",
    price: 10.50,
    category: "Wraps & Sandwiches",
    image: "https://images.unsplash.com/photo-1626700051175-6518c4793f4f?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 8,
    salesCount: 94
  },
  {
    id: "m4",
    name: "Truffle Pasta",
    description: "Silky pasta tossed with cream, mushrooms, parmesan, and truffle oil.",
    price: 14.20,
    category: "Pasta",
    image: "https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 14,
    salesCount: 88
  },
  {
    id: "m5",
    name: "Loaded Fries",
    description: "Crisp fries topped with melted cheese, jalapeños, and smoky salsa.",
    price: 8.90,
    category: "Sides",
    image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 5,
    salesCount: 210
  },
  {
    id: "m6",
    name: "Fresh Citrus Salad",
    description: "Mixed greens, avocado, citrus slices, and a bright herb dressing.",
    price: 9.30,
    category: "Salads",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 7,
    salesCount: 64
  },
  {
    id: "m7",
    name: "Honey Glazed Wings",
    description: "Sticky wings finished with honey, garlic, and a touch of chili.",
    price: 11.70,
    category: "Sides",
    image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 10,
    salesCount: 130
  },
  {
    id: "m8",
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a molten center and vanilla cream.",
    price: 7.50,
    category: "Desserts",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 8,
    salesCount: 180
  },
  {
    id: "m9",
    name: "Mango Passion Smoothie",
    description: "Refreshing blend of ripe mango, passionfruit, and Greek yogurt.",
    price: 5.50,
    category: "Beverages",
    image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 4,
    salesCount: 140
  },
  {
    id: "m10",
    name: "Iced Caramel Macchiato",
    description: "Rich espresso, cold milk, and sweet caramel syrup over ice.",
    price: 4.90,
    category: "Beverages",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80",
    available: true,
    preparationTime: 3,
    salesCount: 195
  }
];

const defaultInventory: InventoryItem[] = [
  { id: "i1", name: "Premium Beef Patties", stock: 120, unit: "pcs", minStock: 25, supplierName: "Prime Meats Ltd", supplierContact: "meat@primemeats.com" },
  { id: "i2", name: "Brioche Burger Buns", stock: 15, unit: "pcs", minStock: 30, supplierName: "Daily Breads Co", supplierContact: "baker@dailybread.com" }, // Low stock trigger
  { id: "i3", name: "Cheddar Cheese Slices", stock: 200, unit: "slices", minStock: 50, supplierName: "Dairy Fields", supplierContact: "sales@dairyfields.com" },
  { id: "i4", name: "Fresh Mozzarella", stock: 45, unit: "kg", minStock: 10, supplierName: "Dairy Fields", supplierContact: "sales@dairyfields.com" },
  { id: "i5", name: "Pizza Flour Blend", stock: 8, unit: "kg", minStock: 20, supplierName: "Grain & Mill", supplierContact: "grains@grainmill.com" }, // Low stock trigger
  { id: "i6", name: "Fresh Organic Chicken Wings", stock: 80, unit: "kg", minStock: 15, supplierName: "Poultry Farms Inc", supplierContact: "wings@poultryfarms.com" },
  { id: "i7", name: "Idaho Russet Potatoes", stock: 150, unit: "kg", minStock: 40, supplierName: "Farm Fresh Org", supplierContact: "veg@farmfresh.com" },
  { id: "i8", name: "Alfonso Mango Puree", stock: 35, unit: "L", minStock: 10, supplierName: "Global Fruit Co", supplierContact: "import@globalfruit.com" }
];

const defaultTables: TableItem[] = [
  { number: "Table 1", capacity: 2, status: "available" },
  { number: "Table 2", capacity: 2, status: "available" },
  { number: "Table 3", capacity: 4, status: "available" },
  { number: "Table 4", capacity: 4, status: "available" },
  { number: "Table 5", capacity: 6, status: "available" },
  { number: "Table 6", capacity: 8, status: "available" }
];

const defaultCoupons: Coupon[] = [
  { id: "c1", code: "WELCOME10", discountType: "percentage", discountValue: 10, minOrderValue: 20, active: true },
  { id: "c2", code: "TASTY5", discountType: "fixed", discountValue: 5, minOrderValue: 15, active: true },
  { id: "c3", code: "FEAST20", discountType: "percentage", discountValue: 20, minOrderValue: 50, active: true }
];

const defaultReviews: Review[] = [
  {
    id: "r1",
    customerName: "John Doe",
    rating: 5,
    text: "Tasty Bites is my go-to restaurant! The food is always delicious and the delivery is super fast. Highly recommend!",
    createdAt: new Date().toISOString(),
    approved: true
  },
  {
    id: "r2",
    customerName: "Jane Smith",
    rating: 4,
    text: "I love the variety of dishes at Tasty Bites. The quality is top-notch, and the service is excellent. A must-try for food lovers!",
    createdAt: new Date().toISOString(),
    approved: true
  },
  {
    id: "r3",
    customerName: "Mike Johnson",
    rating: 5,
    text: "Tasty Bites never disappoints! The flavors are amazing, and the delivery is always on time. I can't get enough of their food!",
    createdAt: new Date().toISOString(),
    approved: true
  }
];

const defaultUsers: User[] = [
  { id: "u_admin", email: "admin@tastybites.com", name: "Admin Manager", role: UserRole.ADMIN, points: 500 },
  { id: "u_kitchen", email: "chef@tastybites.com", name: "Chef Marcus", role: UserRole.KITCHEN, points: 0 },
  { id: "u_cashier", email: "cashier@tastybites.com", name: "Cashier Sarah", role: UserRole.CASHIER, points: 0 },
  { id: "u_staff", email: "staff@tastybites.com", name: "Waiter Daniel", role: UserRole.STAFF, points: 0 },
  { id: "u_customer", email: "healerblessing@gmail.com", name: "Blessing", role: UserRole.CUSTOMER, points: 120 }
];

function initDb(): DbSchema {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading db file, regenerating defaults...", e);
    }
  }

  const initialDb: DbSchema = {
    users: defaultUsers,
    menu: defaultMenu,
    orders: [
      {
        id: "ord-101",
        customerName: "Sarah Williams",
        items: [
          { id: "oi1", menuItemId: "m1", name: "Smoky BBQ Burger", price: 12.90, quantity: 1 },
          { id: "oi2", menuItemId: "m5", name: "Loaded Fries", price: 8.90, quantity: 1 }
        ],
        subtotal: 21.80,
        discount: 2.18,
        total: 19.62,
        status: OrderStatus.SERVED,
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
        paymentMethod: "card",
        paymentStatus: "paid",
        tableNumber: "Table 3"
      },
      {
        id: "ord-102",
        customerName: "Alex Mercer",
        items: [
          { id: "oi3", menuItemId: "m2", name: "Garden Pizza", price: 13.40, quantity: 2 }
        ],
        subtotal: 26.80,
        discount: 0,
        total: 26.80,
        status: OrderStatus.PREPARING,
        createdAt: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
        paymentMethod: "mpesa",
        paymentStatus: "paid",
        tableNumber: "Table 1"
      }
    ],
    reservations: [
      {
        id: "res-101",
        customerName: "Jane Smith",
        customerPhone: "+1 (555) 123-4567",
        date: new Date().toISOString().split("T")[0],
        time: "19:00",
        guests: 4,
        tableNumber: "Table 3",
        status: "confirmed"
      }
    ],
    tables: defaultTables,
    inventory: defaultInventory,
    reviews: defaultReviews,
    coupons: defaultCoupons
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
  return initialDb;
}

const db = initDb();

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

app.post("/api/auth/quick-login", (req, res) => {
  const { role } = req.body;
  const user = db.users.find(u => u.role === role);
  if (user) {
    res.json({ success: true, user });
  } else {
    const newUser: User = {
      id: "u_" + Math.random().toString(36).substr(2, 9),
      email: `${role}@tastybites.com`,
      name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
      role: role as UserRole,
      points: 100
    };
    db.users.push(newUser);
    saveDb();
    res.json({ success: true, user: newUser });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      id: "u_" + Math.random().toString(36).substr(2, 9),
      email,
      name: name || email.split("@")[0],
      role: UserRole.CUSTOMER,
      points: 50
    };
    db.users.push(user);
    saveDb();
  }
  res.json({ success: true, user });
});

app.get("/api/menu", (req, res) => {
  res.json(db.menu);
});

app.post("/api/menu", (req, res) => {
  const newItem: MenuItem = {
    id: "m" + (db.menu.length + 1),
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category,
    image: req.body.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    available: req.body.available !== false,
    preparationTime: Number(req.body.preparationTime || 10),
    salesCount: 0
  };
  db.menu.push(newItem);
  saveDb();
  res.json(newItem);
});

app.put("/api/menu/:id", (req, res) => {
  const index = db.menu.findIndex(item => item.id === req.params.id);
  if (index !== -1) {
    db.menu[index] = { ...db.menu[index], ...req.body };
    saveDb();
    res.json(db.menu[index]);
  } else {
    res.status(404).json({ error: "Item not found" });
  }
});

app.delete("/api/menu/:id", (req, res) => {
  const index = db.menu.findIndex(item => item.id === req.params.id);
  if (index !== -1) {
    const deleted = db.menu.splice(index, 1);
    saveDb();
    res.json(deleted[0]);
  } else {
    res.status(404).json({ error: "Item not found" });
  }
});

app.get("/api/orders", (req, res) => {
  res.json(db.orders);
});

app.post("/api/orders", (req, res) => {
  const { customerName, customerId, items, subtotal, discount, total, paymentMethod, tableNumber, isQrOrder } = req.body;
  
  const newOrder: Order = {
    id: "ord-" + Math.floor(100 + Math.random() * 900),
    customerId,
    customerName: customerName || "Guest",
    items,
    subtotal: Number(subtotal),
    discount: Number(discount),
    total: Number(total),
    status: OrderStatus.RECEIVED,
    createdAt: new Date().toISOString(),
    paymentMethod,
    paymentStatus: paymentMethod === "cash" ? "pending" : "paid",
    tableNumber,
    isQrOrder: !!isQrOrder
  };

  db.orders.push(newOrder);

  // update metrics and stocks
  items.forEach((item: any) => {
    const mItem = db.menu.find(m => m.id === item.menuItemId);
    if (mItem) mItem.salesCount += item.quantity;

    if (item.name.toLowerCase().includes("burger")) {
      const bun = db.inventory.find(i => i.id === "i2");
      const beef = db.inventory.find(i => i.id === "i1");
      const cheese = db.inventory.find(i => i.id === "i3");
      if (bun) bun.stock = Math.max(0, bun.stock - item.quantity);
      if (beef) beef.stock = Math.max(0, beef.stock - item.quantity);
      if (cheese) cheese.stock = Math.max(0, cheese.stock - item.quantity);
    } else if (item.name.toLowerCase().includes("pizza")) {
      const cheese = db.inventory.find(i => i.id === "i4");
      const flour = db.inventory.find(i => i.id === "i5");
      if (cheese) cheese.stock = Math.max(0, cheese.stock - (item.quantity * 0.2));
      if (flour) flour.stock = Math.max(0, flour.stock - (item.quantity * 0.3));
    } else if (item.name.toLowerCase().includes("fries")) {
      const potato = db.inventory.find(i => i.id === "i7");
      if (potato) potato.stock = Math.max(0, potato.stock - (item.quantity * 0.25));
    } else if (item.name.toLowerCase().includes("wing")) {
      const wings = db.inventory.find(i => i.id === "i6");
      if (wings) wings.stock = Math.max(0, wings.stock - (item.quantity * 0.4));
    }
  });

  if (customerId) {
    const user = db.users.find(u => u.id === customerId);
    if (user) {
      user.points += Math.floor(Number(total) * 0.5);
    }
  }

  saveDb();
  res.json(newOrder);
});

app.put("/api/orders/:id", (req, res) => {
  const index = db.orders.findIndex(ord => ord.id === req.params.id);
  if (index !== -1) {
    db.orders[index] = { ...db.orders[index], ...req.body };
    saveDb();
    res.json(db.orders[index]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

app.get("/api/tables", (req, res) => {
  res.json(db.tables);
});

app.get("/api/reservations", (req, res) => {
  res.json(db.reservations);
});

app.post("/api/reservations", (req, res) => {
  const { customerName, customerId, customerPhone, date, time, guests, tableNumber } = req.body;
  
  const newRes: Reservation = {
    id: "res-" + Math.floor(100 + Math.random() * 900),
    customerId,
    customerName,
    customerPhone,
    date,
    time,
    guests: Number(guests),
    tableNumber,
    status: "confirmed"
  };

  db.reservations.push(newRes);

  const tbl = db.tables.find(t => t.number === tableNumber);
  if (tbl) tbl.status = "reserved";

  saveDb();
  res.json(newRes);
});

app.get("/api/inventory", (req, res) => {
  res.json(db.inventory);
});

app.put("/api/inventory/:id", (req, res) => {
  const index = db.inventory.findIndex(inv => inv.id === req.params.id);
  if (index !== -1) {
    db.inventory[index] = { ...db.inventory[index], ...req.body };
    saveDb();
    res.json(db.inventory[index]);
  } else {
    res.status(404).json({ error: "Inventory item not found" });
  }
});

app.post("/api/inventory/:id/restock", (req, res) => {
  const { amount } = req.body;
  const item = db.inventory.find(inv => inv.id === req.params.id);
  if (item) {
    item.stock += Number(amount);
    saveDb();
    res.json(item);
  } else {
    res.status(404).json({ error: "Item not found" });
  }
});

app.get("/api/coupons", (req, res) => {
  res.json(db.coupons);
});

app.post("/api/coupons/validate", (req, res) => {
  const { code, orderValue } = req.body;
  const coupon = db.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.active);
  if (!coupon) {
    return res.status(400).json({ valid: false, error: "Invalid or inactive coupon code" });
  }
  if (orderValue < coupon.minOrderValue) {
    return res.status(400).json({ 
      valid: false, 
      error: `Minimum order value of $${coupon.minOrderValue.toFixed(2)} required for this coupon` 
    });
  }
  res.json({ valid: true, coupon });
});

app.get("/api/users/:id", (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/api/loyalty/redeem", (req, res) => {
  const { userId, pointsCost, discountValue } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (user.points < pointsCost) {
    return res.status(400).json({ error: `Insufficient points. You need ${pointsCost} points but only have ${user.points}.` });
  }

  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const couponCode = `LYL-${discountValue}-${suffix}`;

  user.points -= Number(pointsCost);

  const newCoupon: Coupon = {
    id: "c_loy_" + Math.random().toString(36).substring(2, 11),
    code: couponCode,
    discountType: "fixed",
    discountValue: Number(discountValue),
    minOrderValue: Number(discountValue) + 5,
    active: true
  };

  db.coupons.push(newCoupon);
  saveDb();

  res.json({
    success: true,
    couponCode,
    updatedPoints: user.points,
    coupon: newCoupon,
    message: `Successfully redeemed ${pointsCost} points for a $${discountValue} discount coupon: ${couponCode}`
  });
});

app.get("/api/reviews", (req, res) => {
  res.json(db.reviews);
});

app.post("/api/reviews", (req, res) => {
  const { customerName, rating, text } = req.body;
  const newReview: Review = {
    id: "r" + (db.reviews.length + 1),
    customerName: customerName || "Anonymous Guest",
    rating: Number(rating),
    text,
    createdAt: new Date().toISOString(),
    approved: true
  };
  db.reviews.unshift(newReview);
  saveDb();
  res.json(newReview);
});

app.put("/api/reviews/:id/approve", (req, res) => {
  const review = db.reviews.find(r => r.id === req.params.id);
  if (review) {
    review.approved = req.body.approved;
    saveDb();
    res.json(review);
  } else {
    res.status(404).json({ error: "Review not found" });
  }
});

app.get("/api/analytics", (req, res) => {
  const orders = db.orders;
  
  const salesByDate: { [key: string]: { sales: number; revenue: number } } = {};
  orders.forEach(order => {
    const dateStr = order.createdAt.split("T")[0];
    if (!salesByDate[dateStr]) {
      salesByDate[dateStr] = { sales: 0, revenue: 0 };
    }
    salesByDate[dateStr].sales += 1;
    if (order.status !== OrderStatus.REFUNDED) {
      salesByDate[dateStr].revenue += order.total;
    }
  });

  const dailyAnalytics = Object.keys(salesByDate).map(date => ({
    date,
    sales: salesByDate[date].sales,
    revenue: Number(salesByDate[date].revenue.toFixed(2))
  })).sort((a, b) => a.date.localeCompare(b.date));

  const itemPopularity = db.menu.map(item => ({
    name: item.name,
    sales: item.salesCount,
    category: item.category,
    revenue: Number((item.salesCount * item.price).toFixed(2))
  })).sort((a, b) => b.sales - a.sales).slice(0, 5);

  const statusCounts = orders.reduce((acc: any, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  const categorySalesMap: any = {};
  db.menu.forEach(item => {
    categorySalesMap[item.category] = (categorySalesMap[item.category] || 0) + item.salesCount;
  });
  const categorySales = Object.keys(categorySalesMap).map(category => ({
    name: category,
    value: categorySalesMap[category]
  }));

  res.json({
    dailyAnalytics,
    itemPopularity,
    statusCounts,
    categorySales,
    summary: {
      totalRevenue: Number(orders.filter(o => o.status !== OrderStatus.REFUNDED).reduce((sum, o) => sum + o.total, 0).toFixed(2)),
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === OrderStatus.RECEIVED || o.status === OrderStatus.PREPARING).length,
      lowStockAlerts: db.inventory.filter(i => i.stock <= i.minStock).length
    }
  });
});

app.post("/api/recommend", async (req, res) => {
  const { previousOrders, timeOfDay, preferences } = req.body;
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
    const defaultRecs = db.menu.slice(0, 3).map(item => ({
      id: item.id,
      name: item.name,
      reason: `Highly popular matching your typical craving at ${timeOfDay || "this hour"}!`
    }));
    return res.json({
      recommendations: defaultRecs,
      note: "Smart predictive recommendations shown (provide Gemini Key to unlock full personalized generative recommendations)"
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const menuList = db.menu.map(item => `${item.id}: ${item.name} (${item.category}) - ${item.description}`).join("\n");
    
    const prompt = `You are a friendly restaurant AI sommelier and concierge for "Tasty Bites".
Given the following customer details:
- Previous orders: ${JSON.stringify(previousOrders || [])}
- Current Time of Day/Hour: ${timeOfDay || "Anytime"}
- Custom food preferences/cravings/diet: ${preferences || "No specific preferences"}

And our active menu:
${menuList}

Recommend exactly 3 food items from our menu that best suit this customer.
Provide the response as a JSON array of objects, with each object containing:
- "id": (must match an active menu item ID perfectly, e.g. "m1")
- "name": (matching the food name)
- "reason": (a short, appetizing, 1-sentence explanation of why we recommend this to them based on their profile).

Return ONLY the JSON. No markdown codeblocks, no extra words. Just the array.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "[]";
    const parsed = JSON.parse(text);
    res.json({ recommendations: parsed });

  } catch (err: any) {
    console.error("Gemini API Recommendation Error:", err);
    const defaultRecs = db.menu.slice(0, 3).map(item => ({
      id: item.id,
      name: item.name,
      reason: `An exquisite chef favorite matching your typical dining hours.`
    }));
    res.json({
      recommendations: defaultRecs,
      error: err.message
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
