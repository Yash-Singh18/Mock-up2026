/**
 * botLogic.js - Chatbot Backend Logic
 * Location: store/chatbot/backend/botLogic.js
 *
 * Uses LangChain JS with tool-calling to power an intelligent store assistant.
 * Reads products, users, orders from JSON databases and prompt files.
 */

const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, AIMessage, SystemMessage } = require('@langchain/core/messages');
const { tool } = require('@langchain/core/tools');
const { z } = require('zod');
const fs = require('fs');
const path = require('path');

// ─── Path Configuration ───────────────────────────────────────────────────────

const DB_PATH = path.join(__dirname, '../database');
const PROMPTS_PATH = path.join(__dirname, '../prompts');

const PRODUCTS_FILE = path.join(DB_PATH, 'products.json');
const USERS_FILE = path.join(DB_PATH, 'users.json');
const ORDERS_FILE = path.join(DB_PATH, 'orders.json');
const SESSION_FILE = path.join(DB_PATH, 'session.json');
const CARTS_FILE = path.join(DB_PATH, 'carts.json');

// ─── Utility Helpers ──────────────────────────────────────────────────────────

function readJSON(filePath) {
    try {
        const raw = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(raw || '[]');
    } catch (err) {
        return [];
    }
}

function writeJSON(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 4));
}

function readPromptFile(filename) {
    try {
        return fs.readFileSync(path.join(PROMPTS_PATH, filename), 'utf8');
    } catch {
        return `[${filename} not found]`;
    }
}

/**
 * Returns the active ArmsoryID from session.json.
 * session.json is expected to be an object like: { armsoryID: "ARM-001" }
 * or an array where we pick the active session.
 */
function getActiveArmsoryID() {
    try {
        const session = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
        if (Array.isArray(session)) {
            const active = session.find(s => s.active);
            return active ? active.armsoryID : null;
        }
        return session.armsoryID || null;
    } catch {
        return null;
    }
}

// ─── LangChain Tools ──────────────────────────────────────────────────────────

/**
 * Tool: Get all products or search by keyword
 */
const getProductsTool = tool(
    async ({ query }) => {
        const products = readJSON(PRODUCTS_FILE);

        // Return a condensed catalog so the agent can semantically match queries
        const catalog = products.map(p => ({
            id: p.id,
            productName: p.productName,
            category: p.category,
            details: p.description,
            flavor: p.additionalInfo?.flavor,
            price: p.displayPrice
        }));

        if (!query || query.trim() === '') {
            return JSON.stringify(catalog);
        }

        return JSON.stringify(catalog); // Always return full catalog and let the LLM filter
    },
    {
        name: 'get_products',
        description: 'Fetch the entire product catalog from the store. Use this whenever the user asks about ANY product. DO NOT specify a query; fetch the whole catalog and use your own semantic matching to find what the user meant (e.g. "White Monster" is "Monster Energy Ultra White").',
        schema: z.object({
            query: z.string().optional().describe('Unused. Leave empty to fetch the whole catalog.'),
        }),
    }
);

/**
 * Tool: Get a specific product by ID
 */
const getProductByIdTool = tool(
    async ({ productId }) => {
        const products = readJSON(PRODUCTS_FILE);
        const product = products.find(p => p.id === productId);
        if (!product) return JSON.stringify({ error: 'Product not found' });
        return JSON.stringify(product);
    },
    {
        name: 'get_product_by_id',
        description: 'Fetch detailed information about a specific product by its ID.',
        schema: z.object({
            productId: z.string().describe('The product ID to fetch.'),
        }),
    }
);

/**
 * Tool: Get current user profile using ArmsoryID from session
 */
const getUserProfileTool = tool(
    async () => {
        const armsoryID = getActiveArmsoryID();
        if (!armsoryID) return JSON.stringify({ error: 'No active session found.' });

        const users = readJSON(USERS_FILE);
        const user = users.find(u => u.armsoryID === armsoryID);
        if (!user) return JSON.stringify({ error: 'User not found.' });

        // Omit sensitive fields
        const { password, ...safeUser } = user;
        return JSON.stringify(safeUser);
    },
    {
        name: 'get_user_profile',
        description: 'Fetch the profile of the currently logged-in user using their ArmsoryID from the active session.',
        schema: z.object({
            _dummy: z.string().optional().describe('Dummy parameter. Leave this empty.')
        }),
    }
);

/**
 * Tool: Get orders for the current user
 */
const getUserOrdersTool = tool(
    async ({ status }) => {
        const armsoryID = getActiveArmsoryID();
        if (!armsoryID) return JSON.stringify({ error: 'No active session found.' });

        const orders = readJSON(ORDERS_FILE);
        let userOrders = orders.filter(o => o.armsoryID === armsoryID);

        if (status) {
            userOrders = userOrders.filter(o =>
                o.status && o.status.toLowerCase() === status.toLowerCase()
            );
        }

        if (userOrders.length === 0) return JSON.stringify({ message: 'No orders found.' });
        return JSON.stringify(userOrders);
    },
    {
        name: 'get_user_orders',
        description: 'Fetch the orders placed by the currently logged-in user. Optionally filter by order status (e.g., pending, shipped, delivered, cancelled).',
        schema: z.object({
            status: z.string().optional().describe('Filter orders by status: pending, shipped, delivered, cancelled.'),
        }),
    }
);

/**
 * Tool: Get current cart for the user
 */
const getCartTool = tool(
    async () => {
        const cart = readJSON(CARTS_FILE);
        if (!cart || cart.length === 0) return JSON.stringify({ message: 'Your cart is empty.' });
        return JSON.stringify(cart);
    },
    {
        name: 'get_cart',
        description: 'Fetch the current cart contents for the logged-in user.',
        schema: z.object({
            _dummy: z.string().optional().describe('Dummy parameter. Leave this empty.')
        }),
    }
);

/**
 * Tool: Add a product to cart
 */
const addToCartTool = tool(
    async ({ productId, quantity }) => {
        const products = readJSON(PRODUCTS_FILE);
        const product = products.find(p => p.id === productId);
        if (!product) return JSON.stringify({ error: `Product with ID "${productId}" not found.` });

        const cart = readJSON(CARTS_FILE);
        const existingIndex = cart.findIndex(item => item.id === productId);

        if (existingIndex > -1) {
            cart[existingIndex].quantity += quantity;
        } else {
            cart.push({ ...product, quantity });
        }

        writeJSON(CARTS_FILE, cart);
        return JSON.stringify({ success: true, message: `Added ${quantity}x "${product.productName}" to your cart.`, cart, product });
    },
    {
        name: 'add_to_cart',
        description: 'Add a product to the cart. Requires the product ID and quantity. Always confirm the product details before adding.',
        schema: z.object({
            productId: z.string().describe('The ID of the product to add.'),
            quantity: z.number().min(1).describe('Quantity to add.'),
        }),
    }
);

/**
 * Tool: Remove a product from cart
 */
const removeFromCartTool = tool(
    async ({ productId }) => {
        let cart = readJSON(CARTS_FILE);
        const item = cart.find(i => i.id === productId);
        if (!item) return JSON.stringify({ error: 'Item not found in cart.' });

        cart = cart.filter(i => i.id !== productId);
        writeJSON(CARTS_FILE, cart);
        return JSON.stringify({ success: true, message: `Removed "${item.productName}" from your cart.`, cart });
    },
    {
        name: 'remove_from_cart',
        description: 'Remove a product entirely from the cart by product ID.',
        schema: z.object({
            productId: z.string().describe('The product ID to remove from the cart.'),
        }),
    }
);

/**
 * Tool: Update cart item quantity
 */
const updateCartQuantityTool = tool(
    async ({ productId, quantity }) => {
        let cart = readJSON(CARTS_FILE);
        const index = cart.findIndex(i => i.id === productId);
        if (index === -1) return JSON.stringify({ error: 'Item not found in cart.' });

        if (quantity <= 0) {
            const removed = cart[index];
            cart.splice(index, 1);
            writeJSON(CARTS_FILE, cart);
            return JSON.stringify({ success: true, message: `Removed "${removed.productName}" from your cart.`, cart });
        }

        cart[index].quantity = quantity;
        writeJSON(CARTS_FILE, cart);
        return JSON.stringify({ success: true, message: `Updated quantity of "${cart[index].productName}" to ${quantity}.`, cart });
    },
    {
        name: 'update_cart_quantity',
        description: 'Update the quantity of a specific item in the cart. Setting quantity to 0 removes it.',
        schema: z.object({
            productId: z.string().describe('Product ID to update.'),
            quantity: z.number().min(0).describe('New quantity. Set to 0 to remove.'),
        }),
    }
);

/**
 * Tool: Cancel an order
 * Business rules: Only orders with status "pending" can be cancelled.
 */
const cancelOrderTool = tool(
    async ({ orderId }) => {
        const armsoryID = getActiveArmsoryID();
        if (!armsoryID) return JSON.stringify({ error: 'No active session found.' });

        const orders = readJSON(ORDERS_FILE);
        const index = orders.findIndex(o => o.id === orderId && o.armsoryID === armsoryID);

        if (index === -1) {
            return JSON.stringify({ error: 'Order not found or does not belong to you.' });
        }

        const order = orders[index];
        const cancellableStatuses = ['pending', 'processing'];

        if (!cancellableStatuses.includes(order.status?.toLowerCase())) {
            return JSON.stringify({
                error: `Cannot cancel order #${orderId}. Orders with status "${order.status}" cannot be cancelled. Only orders in "pending" or "processing" state can be cancelled.`,
            });
        }

        orders[index].status = 'cancelled';
        orders[index].cancelledAt = new Date().toISOString();
        writeJSON(ORDERS_FILE, orders);

        return JSON.stringify({
            success: true,
            message: `Order #${orderId} has been successfully cancelled.`,
            order: orders[index],
        });
    },
    {
        name: 'cancel_order',
        description: 'Cancel an order by order ID. Only orders in "pending" or "processing" status can be cancelled. Always confirm with the user before cancelling.',
        schema: z.object({
            orderId: z.string().describe('The order ID to cancel.'),
        }),
    }
);

/**
 * Tool: Read static prompt/policy files
 */
const getPolicyInfoTool = tool(
    async ({ topic }) => {
        const topicMap = {
            'terms': 'termsandcondition.txt',
            'termsandconditions': 'termsandcondition.txt',
            'terms and conditions': 'termsandcondition.txt',
            'return': 'returnandrefund.txt',
            'refund': 'returnandrefund.txt',
            'returnandrefund': 'returnandrefund.txt',
            'return and refund': 'returnandrefund.txt',
            'company': 'companyinfo.txt',
            'companyinfo': 'companyinfo.txt',
            'about': 'companyinfo.txt',
            'vision': 'companyinfo.txt',
            'mission': 'companyinfo.txt',
        };

        if (!topic) return "Error: 'topic' is required to search for policies.";

        const normalized = topic.toLowerCase().replace(/[^a-z\s]/g, '').trim();
        const filename = topicMap[normalized];

        if (!filename) {
            return `Topic "${topic}" not recognized. Available topics: terms and conditions, return and refund, company info.`;
        }

        return readPromptFile(filename);
    },
    {
        name: 'get_policy_info',
        description: 'Retrieve store policy or company information from policy files. Use for questions about terms & conditions, return/refund policy, or company info (vision, mission, about us).',
        schema: z.object({
            topic: z.string().describe('The topic to look up: "terms", "return", "refund", "company", "about", "vision", "mission".'),
        }),
    }
);

// ─── Tool Registry ────────────────────────────────────────────────────────────

const ALL_TOOLS = [
    getProductsTool,
    getProductByIdTool,
    getUserProfileTool,
    getUserOrdersTool,
    getCartTool,
    addToCartTool,
    removeFromCartTool,
    updateCartQuantityTool,
    cancelOrderTool,
    getPolicyInfoTool,
];

// ─── System Prompt Builder ────────────────────────────────────────────────────

function buildSystemPrompt() {
    const companyInfo = readPromptFile('companyinfo.txt');
    return `You are an intelligent and helpful customer support assistant for this store.

COMPANY CONTEXT:
${companyInfo}

YOUR ROLE:
- Help customers find products, manage their cart, track orders, and understand store policies.
- You ONLY assist the currently logged-in user — never expose another user's data.

NLP PRODUCT SEARCH PROTOCOL:
When a user asks about ANY product (e.g. "do you have white monster?", "I want snickers") or asks to add to cart:
1. CALL the \`get_products\` tool WITHOUT passing a query to load the catalog into your context.
2. Read the catalog and use Semantic Knowledge to map their slang to the correct \`productName\` (e.g. "white monster" -> "White monster").
3. IMPORTANT: When adding a product to the cart, you MUST use the exact string \`id\` as found in the catalog (e.g. "ed1000", "ed1220"). NEVER use a numeric index like "1" or "4". You MUST provide the exact string ID.

CAPABILITIES:
- Search and browse products via context injection.
- Manage the user's cart (add, remove, update quantities).
- View orders and order details.
- Provide information on return/refund policy, terms & conditions.

CRITICAL RULES:
- Never hallucinate product IDs, prices, or orders.
- If a tool fails (e.g., missing parameter), read the error message and call it again correctly.
- Always be friendly, professional, and concise.

Current date: ${new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
}

// ─── Model Initialization ─────────────────────────────────────────────────────

function createModel() {
    const apiKey = process.env.API_KEY_CHATBOT;
    if (!apiKey) {
        throw new Error('API_KEY_CHATBOT is not set in the .env file.');
    }

    const model = new ChatOpenAI({
        apiKey,
        model: 'google/gemini-2.5-flash',
        temperature: 0.3,
        maxTokens: 1024,
        maxRetries: 5,
        configuration: {
            baseURL: 'https://openrouter.ai/api/v1',
        },
    });

    return model.bindTools(ALL_TOOLS);
}

// ─── Core Chat Function ───────────────────────────────────────────────────────

/**
 * processMessage
 * @param {string} userMessage - The user's input
 * @param {Array}  history     - Array of { role: 'user'|'assistant', content: string }
 * @returns {Promise<{ reply: string, updatedHistory: Array }>}
 */
async function processMessage(userMessage, history = []) {
    const modelWithTools = createModel();

    // Build LangChain message list from history
    const messages = [
        new SystemMessage(buildSystemPrompt()),
        ...history.map(h =>
            h.role === 'user' ? new HumanMessage(h.content) : new AIMessage(h.content)
        ),
        new HumanMessage(userMessage),
    ];

    let finalReply = '';

    // Agentic loop: keep calling tools until the model produces a final text response
    const MAX_ITERATIONS = 8;
    let iteration = 0;
    let currentMessages = [...messages];
    let actionMetadata = null;

    while (iteration < MAX_ITERATIONS) {
        iteration++;
        const response = await modelWithTools.invoke(currentMessages);

        // Check if there are tool calls to handle
        const toolCalls = response.tool_calls || [];

        if (toolCalls.length === 0) {
            // No more tool calls — extract final text
            finalReply = typeof response.content === 'string'
                ? response.content
                : response.content.map(c => c.text || '').join('').trim();
            break;
        }

        // Add the assistant's tool-call response to message history
        currentMessages.push(response);

        // Execute each tool call
        const { ToolMessage } = require('@langchain/core/messages');

        for (const tc of toolCalls) {
            const matchedTool = ALL_TOOLS.find(t => t.name === tc.name);
            if (!matchedTool) {
                currentMessages.push(
                    new ToolMessage(`Tool "${tc.name}" not found.`, tc.id)
                );
                continue;
            }

            try {
                const result = await matchedTool.invoke(tc.args);
                currentMessages.push(new ToolMessage(result, tc.id));

                // Intercept add_to_cart for frontend Visual Confirmations
                if (tc.name === 'add_to_cart') {
                    const parsed = JSON.parse(result);
                    if (parsed.success && parsed.product) {
                        actionMetadata = { type: 'ADD_TO_CART', product: parsed.product };
                    }
                }
            } catch (err) {
                currentMessages.push(
                    new ToolMessage(`Error executing tool "${tc.name}": ${err.message}`, tc.id)
                );
            }
        }
    }

    if (!finalReply) {
        finalReply = 'I encountered an issue processing your request. Please try again.';
    }

    // Update history
    const updatedHistory = [
        ...history,
        { role: 'user', content: userMessage },
        { role: 'assistant', content: finalReply },
    ];

    return { reply: finalReply, updatedHistory, actionMetadata };
}

module.exports = { processMessage };