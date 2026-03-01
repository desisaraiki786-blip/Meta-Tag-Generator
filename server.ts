import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";

const db = new Database("tools.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    code_html TEXT,
    code_css TEXT,
    code_js TEXT,
    article_content TEXT,
    meta_title TEXT,
    meta_description TEXT,
    faqs TEXT,
    views INTEGER DEFAULT 0,
    rating REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
`);

// Seed default admin if not exists (In production, use hashed passwords)
const adminExists = db.prepare("SELECT * FROM admin WHERE username = ?").get("admin");
if (!adminExists) {
  db.prepare("INSERT INTO admin (username, password) VALUES (?, ?)").run("admin", "admin123");
}

// Seed categories
const categories = ["SEO", "Development", "Writing", "Images", "Unit Converter"];
const insertCat = db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)");
categories.forEach(cat => insertCat.run(cat));

// Seed some demo tools
const demoTools = [
  {
    name: "Word Counter",
    slug: "word-counter",
    category: "Text Tools",
    description: "Count words and characters in your text instantly.",
    code_html: `
      <div class="tool-container">
        <textarea id="textInput" placeholder="Paste your text here..."></textarea>
        <div class="stats">
          <span>Words: <b id="wordCount">0</b></span>
          <span>Characters: <b id="charCount">0</b></span>
        </div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      textarea { width: 100%; height: 200px; padding: 1rem; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; }
      .stats { display: flex; gap: 2rem; font-size: 1.1rem; }
    `,
    code_js: `
      const input = document.getElementById('textInput');
      const wordCount = document.getElementById('wordCount');
      const charCount = document.getElementById('charCount');
      input.addEventListener('input', () => {
        const text = input.value.trim();
        wordCount.innerText = text ? text.split(/\\s+/).length : 0;
        charCount.innerText = input.value.length;
      });
    `
  },
  {
    name: "Age Calculator",
    slug: "age-calculator",
    category: "Calculator Tools",
    description: "Calculate your exact age in years, months, and days.",
    code_html: `
      <div class="tool-container">
        <input type="date" id="dob" />
        <button onclick="calculateAge()">Calculate Age</button>
        <div id="result" class="result"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; max-width: 300px; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #2563eb; color: white; border: none; cursor: pointer; font-weight: bold; }
      .result { font-size: 1.2rem; font-weight: bold; color: #2563eb; }
    `,
    code_js: `
      function calculateAge() {
        const dob = new Date(document.getElementById('dob').value);
        if (!dob.getTime()) return;
        const diff = Date.now() - dob.getTime();
        const ageDate = new Date(diff);
        const years = Math.abs(ageDate.getUTCFullYear() - 1970);
        document.getElementById('result').innerText = "You are " + years + " years old!";
      }
    `
  },
  {
    name: "JSON Formatter",
    slug: "json-formatter",
    category: "Developer & SEO Tools",
    description: "Format and beautify your JSON code instantly.",
    code_html: `
      <div class="tool-container">
        <textarea id="jsonInput" placeholder="Paste your messy JSON here..."></textarea>
        <button onclick="formatJSON()">Format JSON</button>
        <pre id="jsonOutput"></pre>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      textarea { width: 100%; height: 150px; padding: 1rem; border: 1px solid #ddd; border-radius: 8px; font-family: monospace; }
      button { padding: 0.8rem; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; }
      pre { padding: 1rem; background: #f4f4f5; border-radius: 8px; overflow-x: auto; min-height: 100px; font-size: 0.9rem; }
    `,
    code_js: `
      function formatJSON() {
        const input = document.getElementById('jsonInput').value;
        const output = document.getElementById('jsonOutput');
        try {
          const obj = JSON.parse(input);
          output.innerText = JSON.stringify(obj, null, 2);
          output.style.color = 'inherit';
        } catch (e) {
          output.innerText = "Invalid JSON: " + e.message;
          output.style.color = 'red';
        }
      }
    `
  },
  {
    name: "BMI Calculator",
    slug: "bmi-calculator",
    category: "Calculator Tools",
    description: "Calculate your Body Mass Index (BMI) and check your health status.",
    code_html: `
      <div class="tool-container">
        <input type="number" id="weight" placeholder="Weight (kg)" />
        <input type="number" id="height" placeholder="Height (cm)" />
        <button onclick="calculateBMI()">Calculate BMI</button>
        <div id="bmiResult" class="result"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; max-width: 300px; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #8b5cf6; color: white; border: none; cursor: pointer; }
      .result { font-size: 1.2rem; font-weight: bold; }
    `,
    code_js: `
      function calculateBMI() {
        const w = parseFloat(document.getElementById('weight').value);
        const h = parseFloat(document.getElementById('height').value) / 100;
        if (w && h) {
          const bmi = (w / (h * h)).toFixed(1);
          let status = "";
          if (bmi < 18.5) status = "Underweight";
          else if (bmi < 25) status = "Normal";
          else if (bmi < 30) status = "Overweight";
          else status = "Obese";
          }
      }
    `
  },
  {
    name: "AI Content Writer",
    slug: "ai-content-writer",
    category: "AI Tools",
    description: "Generate high-quality content for blogs, emails, and more using AI.",
    code_html: `
      <div class="tool-container">
        <input type="text" id="topic" placeholder="Enter topic (e.g. Benefits of Yoga)" />
        <button onclick="generateContent()">Generate Content</button>
        <div id="aiOutput" class="output"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #6366f1; color: white; border: none; cursor: pointer; font-weight: bold; }
      .output { padding: 1rem; background: #f8fafc; border-radius: 8px; min-height: 100px; white-space: pre-wrap; }
    `,
    code_js: `
      function generateContent() {
        const topic = document.getElementById('topic').value;
        const output = document.getElementById('aiOutput');
        if (!topic) return;
        output.innerText = "Generating content for: " + topic + "...\\n\\n(Note: In a real app, this would call the Gemini API. Here is a sample output:)\\n\\n" + 
          topic + " is a fascinating subject that has gained significant attention in recent years. Many experts agree that understanding the core principles of " + topic + " can lead to better outcomes in both personal and professional life...";
      }
    `
  },
  {
    name: "Currency Converter",
    slug: "currency-converter",
    category: "Finance Tools",
    description: "Convert between different world currencies instantly.",
    code_html: `
      <div class="tool-container">
        <input type="number" id="amount" placeholder="Amount" value="1" />
        <select id="from">
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
        </select>
        <span>to</span>
        <select id="to">
          <option value="EUR">EUR</option>
          <option value="USD">USD</option>
          <option value="GBP">GBP</option>
        </select>
        <button onclick="convert()">Convert</button>
        <div id="convResult" class="result"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
      input, select, button { padding: 0.6rem; border-radius: 6px; border: 1px solid #ddd; }
      button { background: #10b981; color: white; border: none; cursor: pointer; }
      .result { width: 100%; margin-top: 1rem; font-size: 1.2rem; font-weight: bold; color: #059669; }
    `,
    code_js: `
      function convert() {
        const amt = document.getElementById('amount').value;
        const from = document.getElementById('from').value;
        const to = document.getElementById('to').value;
        const rates = { USD: 1, EUR: 0.92, GBP: 0.79 };
        const result = (amt / rates[from]) * rates[to];
        document.getElementById('convResult').innerText = amt + " " + from + " = " + result.toFixed(2) + " " + to;
      }
    `
  },
  {
    name: "QR Code Generator",
    slug: "qr-code-generator",
    category: "Utility Tools",
    description: "Create custom QR codes for URLs, text, or contact info.",
    code_html: `
      <div class="tool-container">
        <input type="text" id="qrText" placeholder="Enter URL or text" />
        <button onclick="genQR()">Generate QR Code</button>
        <div id="qrWrap" style="margin-top: 1rem; text-align: center;"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; max-width: 400px; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #000; color: #fff; border: none; cursor: pointer; }
    `,
    code_js: `
      function genQR() {
        const text = document.getElementById('qrText').value;
        const wrap = document.getElementById('qrWrap');
        if (!text) return;
        wrap.innerHTML = '<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(text) + '" alt="QR Code" />';
      }
    `
  },
  {
    name: "Love Calculator",
    slug: "love-calculator",
    category: "Fun & Viral Tools",
    description: "Check the compatibility between two names.",
    code_html: `
      <div class="tool-container">
        <input type="text" id="name1" placeholder="Your Name" />
        <input type="text" id="name2" placeholder="Partner's Name" />
        <button onclick="calcLove()">Calculate Compatibility</button>
        <div id="loveResult" class="result"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; max-width: 300px; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #ec4899; color: white; border: none; cursor: pointer; }
      .result { font-size: 2rem; font-weight: bold; color: #db2777; text-align: center; }
    `,
    code_js: `
      function calcLove() {
        const n1 = document.getElementById('name1').value;
        const n2 = document.getElementById('name2').value;
        if (!n1 || !n2) return;
        const score = Math.floor(Math.random() * 41) + 60; // 60-100%
        document.getElementById('loveResult').innerText = score + "% ❤️";
      }
    `
  },
  {
    name: "Instagram Bio Generator",
    slug: "instagram-bio-generator",
    category: "Social Media Tools",
    description: "Generate creative and catchy bios for your Instagram profile.",
    code_html: `
      <div class="tool-container">
        <select id="vibe">
          <option value="cool">Cool & Edgy</option>
          <option value="professional">Professional</option>
          <option value="aesthetic">Aesthetic</option>
        </select>
        <button onclick="genBio()">Generate Bio</button>
        <div id="bioOutput" class="output"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      select, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #f09433; background: linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%); color: white; border: none; cursor: pointer; }
      .output { padding: 1rem; background: #fff; border: 1px solid #eee; border-radius: 8px; font-style: italic; }
    `,
    code_js: `
      function genBio() {
        const vibe = document.getElementById('vibe').value;
        const bios = {
          cool: ["Living life on my own terms. 🚀", "Making history, one day at a time.", "Not your average human."],
          professional: ["Digital Marketer | Helping brands grow.", "Software Engineer @ TechCorp. 💻", "Passionate about innovation and design."],
          aesthetic: ["✨ Dreaming under the stars ✨", "Soft heart, strong mind.", "Capturing moments in time. 📸"]
        };
        const list = bios[vibe];
        document.getElementById('bioOutput').innerText = list[Math.floor(Math.random() * list.length)];
      }
    `
  },
  {
    name: "HTML Minifier",
    slug: "html-minifier",
    category: "Developer & SEO Tools",
    description: "Compress your HTML code by removing unnecessary spaces and comments.",
    code_html: `
      <div class="tool-container">
        <textarea id="htmlInput" placeholder="Paste your HTML here..."></textarea>
        <button onclick="minifyHTML()">Minify HTML</button>
        <textarea id="htmlOutput" readonly placeholder="Minified output will appear here..."></textarea>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      textarea { width: 100%; height: 150px; padding: 1rem; border: 1px solid #ddd; border-radius: 8px; font-family: monospace; }
      button { padding: 0.8rem; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; }
    `,
    code_js: `
      function minifyHTML() {
        const input = document.getElementById('htmlInput').value;
        const minified = input
          .replace(/\\s+/g, ' ')
          .replace(/\\s*<\\s*/g, '<')
          .replace(/\\s*>\\s*/g, '>')
          .replace(/<!--[\\s\\S]*?-->/g, '')
          .trim();
        document.getElementById('htmlOutput').value = minified;
      }
    `
  },
  {
    name: "Image Compressor",
    slug: "image-compressor",
    category: "Image Tools",
    description: "Reduce image file size without losing quality.",
    code_html: `
      <div class="tool-container">
        <input type="file" id="imgFile" accept="image/*" />
        <button onclick="compressImg()">Compress Image</button>
        <div id="imgStatus" style="margin-top: 1rem;"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #ef4444; color: white; border: none; cursor: pointer; }
    `,
    code_js: `
      function compressImg() {
        const file = document.getElementById('imgFile').files[0];
        const status = document.getElementById('imgStatus');
        if (!file) return;
        status.innerText = "Compressing " + file.name + "... (Simulated)";
        setTimeout(() => {
          status.innerHTML = "<b>Success!</b> Compressed from " + (file.size/1024).toFixed(1) + "KB to " + (file.size/2048).toFixed(1) + "KB. <br><a href='#' style='color:blue'>Download Compressed Image</a>";
        }, 1500);
      }
    `
  },
  {
    name: "PDF Compressor",
    slug: "pdf-compressor",
    category: "PDF Tools",
    description: "Compress PDF files to reduce file size while maintaining quality.",
    code_html: `
      <div class="tool-container">
        <input type="file" id="pdfFile" accept="application/pdf" />
        <button onclick="compressPDF()">Compress PDF</button>
        <div id="pdfStatus" style="margin-top: 1rem;"></div>
      </div>
    `,
    code_css: `
      .tool-container { display: flex; flex-direction: column; gap: 1rem; }
      input, button { padding: 0.8rem; border-radius: 8px; border: 1px solid #ddd; }
      button { background: #dc2626; color: white; border: none; cursor: pointer; }
    `,
    code_js: `
      function compressPDF() {
        const file = document.getElementById('pdfFile').files[0];
        const status = document.getElementById('pdfStatus');
        if (!file) return;
        status.innerText = "Processing " + file.name + "... (Simulated)";
        setTimeout(() => {
          status.innerHTML = "<b>Success!</b> PDF compressed. <br><a href='#' style='color:blue'>Download Optimized PDF</a>";
        }, 2000);
      }
    `
  }
];

const insertTool = db.prepare(`
  INSERT OR IGNORE INTO tools (name, slug, category, description, code_html, code_css, code_js)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

demoTools.forEach(t => insertTool.run(t.name, t.slug, t.category, t.description, t.code_html, t.code_css, t.code_js));

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // --- API ROUTES ---

  // Auth
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM admin WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json({ success: true, token: "mock-jwt-token" });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  // Tools CRUD
  app.get("/api/tools", (req, res) => {
    const tools = db.prepare("SELECT id, name, slug, category, description, thumbnail, views, rating FROM tools ORDER BY created_at DESC").all();
    res.json(tools);
  });

  app.get("/api/tools/:slug", (req, res) => {
    const tool = db.prepare("SELECT * FROM tools WHERE slug = ?").get(req.params.slug);
    if (tool) {
      db.prepare("UPDATE tools SET views = views + 1 WHERE slug = ?").run(req.params.slug);
      res.json(tool);
    } else {
      res.status(404).json({ message: "Tool not found" });
    }
  });

  app.post("/api/tools", (req, res) => {
    const { name, slug, category, description, thumbnail, code_html, code_css, code_js } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO tools (name, slug, category, description, thumbnail, code_html, code_css, code_js)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, slug, category, description, thumbnail, code_html, code_css, code_js);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  });

  app.put("/api/tools/:id", (req, res) => {
    const { name, slug, category, description, thumbnail, code_html, code_css, code_js, article_content, meta_title, meta_description, faqs } = req.body;
    db.prepare(`
      UPDATE tools SET 
        name = ?, slug = ?, category = ?, description = ?, thumbnail = ?, 
        code_html = ?, code_css = ?, code_js = ?, 
        article_content = ?, meta_title = ?, meta_description = ?, faqs = ?
      WHERE id = ?
    `).run(name, slug, category, description, thumbnail, code_html, code_css, code_js, article_content, meta_title, meta_description, faqs, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/tools/:id", (req, res) => {
    db.prepare("DELETE FROM tools WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // AI Article Generation
  app.post("/api/ai/generate-article", async (req, res) => {
    const { toolName, category } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: "Gemini API key not configured" });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a comprehensive SEO package for a tool named "${toolName}" in the "${category}" category.
      
      Requirements:
      1. An 800-word SEO optimized article in Markdown format. Include Introduction, How to Use, Benefits, and Conclusion.
      2. 5 Frequently Asked Questions (FAQs).
      3. A Meta Title (max 60 chars).
      4. A Meta Description (max 150 chars).
      5. Suggested 3 related tool names for internal linking.
      
      Return the response strictly in JSON format with this structure:
      {
        "article": "markdown string",
        "faqs": [
          {"question": "...", "answer": "..."}
        ],
        "meta_title": "...",
        "meta_description": "...",
        "related_tools": ["name1", "name2", "name3"]
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ message: "AI generation failed" });
    }
  });

  app.get("/api/categories", (req, res) => {
    const cats = db.prepare("SELECT * FROM categories").all();
    res.json(cats);
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
