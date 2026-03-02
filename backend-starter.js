// ================================================================
// SwiftKargo Nepal - Backend Starter (Node.js + Express)
// ================================================================

// ── package.json ──────────────────────────────────────────────────
const PACKAGE_JSON = `{
  "name": "swiftkargo-backend",
  "version": "1.0.0",
  "description": "SwiftKargo Nepal Logistics Platform API",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js",
    "migrate": "node src/config/migrate.js",
    "seed": "node src/seeds/index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "multer": "^1.4.5-lts.1",
    "aws-sdk": "^2.1499.0",
    "nodemailer": "^6.9.7",
    "axios": "^1.6.2",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "bull": "^4.12.0",
    "ioredis": "^5.3.2",
    "uuid": "^9.0.1",
    "qrcode": "^1.5.3",
    "jsbarcode": "^3.11.6",
    "pdfkit": "^0.14.0",
    "joi": "^17.11.0",
    "dotenv": "^16.3.1",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}`;

// ── src/app.js ────────────────────────────────────────────────────
const APP_JS = `
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/track', require('./routes/track.routes'));
app.use('/api/shipments', require('./routes/shipment.routes'));
app.use('/api/partner', require('./routes/partner.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/notify', require('./routes/notify.routes'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => console.log(\`SwiftKargo API running on port \${PORT}\`));
module.exports = app;
`;

// ── src/config/database.js ────────────────────────────────────────
const DB_CONFIG = `
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'swiftkargo',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => console.error('DB pool error:', err));

module.exports = { pool, query: (text, params) => pool.query(text, params) };
`;

// ── src/middleware/auth.js ────────────────────────────────────────
const AUTH_MIDDLEWARE = `
const jwt = require('jsonwebtoken');

const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
  next();
};

module.exports = { authenticate, authorize };
`;

// ── src/controllers/auth.controller.js ───────────────────────────
const AUTH_CONTROLLER = `
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const { sendOTP } = require('../services/sms.service');

const generateToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { full_name, email, mobile, password, role = 'customer' } = req.body;
    if (!mobile || !password) return res.status(400).json({ error: 'Mobile and password required' });

    const exists = await query('SELECT id FROM users WHERE mobile = $1', [mobile]);
    if (exists.rows.length) return res.status(409).json({ error: 'Mobile already registered' });

    const password_hash = await bcrypt.hash(password, 12);
    const { rows } = await query(
      'INSERT INTO users (id, email, mobile, password_hash, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, role, mobile',
      [uuidv4(), email, mobile, password_hash, role]
    );

    if (role === 'customer') {
      await query('INSERT INTO customers (id, user_id, full_name) VALUES ($1,$2,$3)', [uuidv4(), rows[0].id, full_name]);
    }

    res.status(201).json({ message: 'Account created', token: generateToken(rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { mobile, email, password } = req.body;
    const identifier = mobile || email;
    const field = mobile ? 'mobile' : 'email';

    const { rows } = await query(\`SELECT * FROM users WHERE \${field} = $1 AND is_active = true\`, [identifier]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    res.json({ token: generateToken(rows[0]), user: { id: rows[0].id, role: rows[0].role, mobile: rows[0].mobile } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.requestOTP = async (req, res) => {
  try {
    const { mobile } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires_at = new Date(Date.now() + 5 * 60 * 1000); // 5 min

    await query(
      'INSERT INTO otp_sessions (id, mobile, otp, expires_at) VALUES ($1,$2,$3,$4)',
      [uuidv4(), mobile, otp, expires_at]
    );

    await sendOTP(mobile, otp); // Sparrow SMS
    res.json({ message: 'OTP sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { mobile, otp } = req.body;
    const { rows } = await query(
      'SELECT * FROM otp_sessions WHERE mobile = $1 AND otp = $2 AND expires_at > NOW() AND is_used = false ORDER BY created_at DESC LIMIT 1',
      [mobile, otp]
    );
    if (!rows.length) return res.status(400).json({ error: 'Invalid or expired OTP' });

    await query('UPDATE otp_sessions SET is_used = true WHERE id = $1', [rows[0].id]);

    let user = await query('SELECT * FROM users WHERE mobile = $1', [mobile]);
    if (!user.rows.length) {
      const id = uuidv4();
      user = await query('INSERT INTO users (id, mobile, role) VALUES ($1,$2,$3) RETURNING *', [id, mobile, 'customer']);
    }
    res.json({ token: generateToken(user.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
`;

// ── src/controllers/shipment.controller.js ───────────────────────
const SHIPMENT_CONTROLLER = `
const { v4: uuidv4 } = require('uuid');
const { query } = require('../config/database');
const trackingService = require('../services/tracking.service');
const notificationService = require('../services/notification.service');
const barcodeService = require('../services/barcode.service');
const pdfService = require('../services/pdf.service');

exports.create = async (req, res) => {
  try {
    const tracking_id = await trackingService.generateTrackingId(req.body.sender_city);
    const id = uuidv4();

    const shipmentData = {
      id, tracking_id,
      ...req.body,
      current_status: 'booked',
      created_by: req.user.id,
    };

    const cols = Object.keys(shipmentData).join(', ');
    const vals = Object.keys(shipmentData).map((_, i) => \`$\${i + 1}\`).join(', ');
    const { rows } = await query(\`INSERT INTO shipments (\${cols}) VALUES (\${vals}) RETURNING *\`, Object.values(shipmentData));

    // Insert first status
    await query(
      'INSERT INTO status_history (id, shipment_id, status, description, updated_by) VALUES ($1,$2,$3,$4,$5)',
      [uuidv4(), id, 'booked', 'Shipment booked successfully', req.user.id]
    );

    // Generate barcode & QR
    const [barcode_url, qr_url] = await Promise.all([
      barcodeService.generateBarcode(tracking_id),
      barcodeService.generateQR(tracking_id),
    ]);
    await query('UPDATE shipments SET barcode_url=$1, qr_url=$2 WHERE id=$3', [barcode_url, qr_url, id]);

    // Send notification
    await notificationService.sendBookingNotification(rows[0]);

    res.status(201).json({ ...rows[0], barcode_url, qr_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, description, location, latitude, longitude, hub_id } = req.body;

    await query('UPDATE shipments SET current_status=$1, updated_at=NOW() WHERE id=$2', [status, id]);
    await query(
      'INSERT INTO status_history (id, shipment_id, status, description, location, hub_id, updated_by, latitude, longitude) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [uuidv4(), id, status, description, location, hub_id, req.user.id, latitude, longitude]
    );

    const { rows } = await query('SELECT * FROM shipments WHERE id=$1', [id]);
    await notificationService.sendStatusNotification(rows[0], status);

    res.json({ message: 'Status updated', shipment: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTimeline = async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT sh.*, h.name as hub_name, u.email as updated_by_email FROM status_history sh LEFT JOIN hubs h ON sh.hub_id=h.id LEFT JOIN users u ON sh.updated_by=u.id WHERE sh.shipment_id=$1 ORDER BY sh.created_at ASC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.downloadInvoice = async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM shipments WHERE id=$1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    const pdf = await pdfService.generateInvoice(rows[0]);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', \`attachment; filename=invoice-\${rows[0].tracking_id}.pdf\`);
    pdf.pipe(res);
    pdf.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
`;

// ── src/services/tracking.service.js ─────────────────────────────
const TRACKING_SERVICE = `
const { query } = require('../config/database');

const CITY_CODES = {
  'kathmandu': 'KTM', 'pokhara': 'PKR', 'biratnagar': 'BRT',
  'butwal': 'BTW', 'chitwan': 'CTW', 'dharan': 'DHR',
  'lalitpur': 'LTP', 'bhaktapur': 'BKT',
};

const getSequence = async (prefix) => {
  const today = new Date().toISOString().slice(0,10).replace(/-/g,'');
  const { rows } = await query(
    'SELECT COUNT(*) FROM shipments WHERE tracking_id LIKE $1',
    [\`SK\${today}\${prefix}%\`]
  );
  return String(parseInt(rows[0].count) + 1).padStart(6, '0');
};

exports.generateTrackingId = async (city = 'kathmandu') => {
  const cityCode = CITY_CODES[city.toLowerCase()] || 'KTM';
  const today = new Date().toISOString().slice(0,10).replace(/-/g,'');
  const seq = await getSequence(cityCode);
  return \`SK\${today}\${cityCode}\${seq}\`;
};
`;

// ── src/services/sms.service.js (Sparrow SMS - Nepal) ────────────
const SMS_SERVICE = `
const axios = require('axios');

const SPARROW_TOKEN = process.env.SPARROW_SMS_TOKEN;
const SPARROW_FROM = process.env.SPARROW_FROM || 'SwiftKargo';

exports.sendOTP = async (mobile, otp) => {
  const message = \`Your SwiftKargo OTP is: \${otp}. Valid for 5 minutes. Do not share.\`;
  return exports.sendSMS(mobile, message);
};

exports.sendSMS = async (to, message) => {
  try {
    const response = await axios.post('https://api.sparrowsms.com/v2/sms/', {
      token: SPARROW_TOKEN,
      from: SPARROW_FROM,
      to,
      text: message,
    });
    return response.data;
  } catch (err) {
    console.error('SMS failed:', err.message);
    throw err;
  }
};

// Status notification templates
exports.getStatusMessage = (shipment, status) => {
  const templates = {
    picked: \`SwiftKargo: Your parcel \${shipment.tracking_id} has been picked up. Track at swiftkargo.com.np\`,
    in_transit: \`SwiftKargo: Parcel \${shipment.tracking_id} is in transit to \${shipment.receiver_city}. ETA: \${shipment.estimated_delivery}\`,
    out_for_delivery: \`SwiftKargo: Parcel \${shipment.tracking_id} is out for delivery. You'll receive it today!\`,
    delivered: \`SwiftKargo: Parcel \${shipment.tracking_id} delivered successfully. Thank you!\`,
    failed: \`SwiftKargo: Delivery of \${shipment.tracking_id} was unsuccessful. We'll retry tomorrow.\`,
  };
  return templates[status] || \`SwiftKargo: Shipment \${shipment.tracking_id} status: \${status}\`;
};
`;

// ── src/services/barcode.service.js ──────────────────────────────
const BARCODE_SERVICE = `
const QRCode = require('qrcode');
const JsBarcode = require('jsbarcode');
const { createCanvas } = require('canvas');
const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
});

exports.generateBarcode = async (trackingId) => {
  const canvas = createCanvas(400, 100);
  JsBarcode(canvas, trackingId, { format: 'CODE128', width: 2, height: 80, displayValue: true });
  const buffer = canvas.toBuffer('image/png');
  return uploadToS3(buffer, \`barcodes/\${trackingId}.png\`);
};

exports.generateQR = async (trackingId) => {
  const url = \`https://swiftkargo.com.np/track/\${trackingId}\`;
  const buffer = await QRCode.toBuffer(url, { width: 200, margin: 2 });
  return uploadToS3(buffer, \`qrcodes/\${trackingId}.png\`);
};

async function uploadToS3(buffer, key) {
  const { Location } = await s3.upload({
    Bucket: process.env.AWS_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: 'image/png',
    ACL: 'public-read',
  }).promise();
  return Location;
}
`;

// ── src/routes/track.routes.js ────────────────────────────────────
const TRACK_ROUTES = `
const router = require('express').Router();
const { query } = require('../config/database');

// PUBLIC - no auth required
router.get('/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    const { rows } = await query(
      'SELECT s.*, sh_list.history FROM shipments s LEFT JOIN LATERAL (SELECT json_agg(sh ORDER BY sh.created_at) as history FROM status_history sh WHERE sh.shipment_id=s.id) sh_list ON true WHERE s.tracking_id=$1 OR s.order_id=$1',
      [trackingId]
    );
    if (!rows.length) return res.status(404).json({ error: 'Shipment not found' });
    
    // Only expose safe fields publicly
    const { id, tracking_id, current_status, sender_city, receiver_city, receiver_name, estimated_delivery, history } = rows[0];
    res.json({ tracking_id, current_status, sender_city, receiver_city, receiver_name, estimated_delivery, timeline: history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
`;

// ── src/routes/admin.routes.js (sample) ──────────────────────────
const ADMIN_ROUTES = `
const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { query } = require('../config/database');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', async (req, res) => {
  try {
    const [total, delivered, failed, inTransit, revenue] = await Promise.all([
      query("SELECT COUNT(*) FROM shipments WHERE created_at::date = CURRENT_DATE"),
      query("SELECT COUNT(*) FROM shipments WHERE current_status='delivered' AND created_at::date = CURRENT_DATE"),
      query("SELECT COUNT(*) FROM shipments WHERE current_status='failed' AND created_at::date = CURRENT_DATE"),
      query("SELECT COUNT(*) FROM shipments WHERE current_status IN ('in_transit','out_for_delivery') AND created_at::date = CURRENT_DATE"),
      query("SELECT COALESCE(SUM(shipping_charge),0) as total FROM shipments WHERE created_at::date = CURRENT_DATE"),
    ]);
    res.json({
      today: {
        total: parseInt(total.rows[0].count),
        delivered: parseInt(delivered.rows[0].count),
        failed: parseInt(failed.rows[0].count),
        in_transit: parseInt(inTransit.rows[0].count),
        revenue: parseFloat(revenue.rows[0].total),
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/shipments', async (req, res) => {
  const { page = 1, limit = 50, status, city } = req.query;
  const offset = (page - 1) * limit;
  let where = 'WHERE 1=1';
  const params = [];
  if (status) { params.push(status); where += \` AND current_status=$\${params.length}\`; }
  if (city) { params.push(\`%\${city}%\`); where += \` AND (sender_city ILIKE $\${params.length} OR receiver_city ILIKE $\${params.length})\`; }
  params.push(limit, offset);
  const { rows } = await query(\`SELECT * FROM shipments \${where} ORDER BY created_at DESC LIMIT $\${params.length - 1} OFFSET $\${params.length}\`, params);
  res.json(rows);
});

router.get('/analytics/export', async (req, res) => {
  // Excel/PDF export logic would go here using ExcelJS or PDFKit
  res.json({ message: 'Export endpoint - implement with ExcelJS' });
});

module.exports = router;
`;

// ── .env.example ─────────────────────────────────────────────────
const ENV_EXAMPLE = `
PORT=5000
FRONTEND_URL=http://localhost:3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=swiftkargo
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# Redis
REDIS_URL=redis://localhost:6379

# Sparrow SMS Nepal
SPARROW_SMS_TOKEN=your_sparrow_sms_token
SPARROW_FROM=SwiftKargo

# AWS S3 (for POD photos, barcodes)
AWS_ACCESS_KEY=your_aws_key
AWS_SECRET_KEY=your_aws_secret
AWS_BUCKET=swiftkargo-media
AWS_REGION=ap-south-1

# Email (Nodemailer / SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=notifications@swiftkargo.com.np
SMTP_PASS=your_app_password
EMAIL_FROM=SwiftKargo <notifications@swiftkargo.com.np>
`;

// ── docker-compose.yml ────────────────────────────────────────────
const DOCKER_COMPOSE = `
version: '3.8'
services:
  api:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      - NODE_ENV=production
    env_file: .env
    depends_on: [postgres, redis]
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    env_file: .env.frontend
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: swiftkargo
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports: ["5432:5432"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    volumes:
      - redisdata:/data

  nginx:
    image: nginx:alpine
    ports: ["80:80", "443:443"]
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on: [api, frontend]

volumes:
  pgdata:
  redisdata:
`;

// ── Combine all into one readable file ───────────────────────────
module.exports = {
  PACKAGE_JSON, APP_JS, DB_CONFIG, AUTH_MIDDLEWARE,
  AUTH_CONTROLLER, SHIPMENT_CONTROLLER, TRACKING_SERVICE,
  SMS_SERVICE, BARCODE_SERVICE, TRACK_ROUTES, ADMIN_ROUTES,
  ENV_EXAMPLE, DOCKER_COMPOSE,
};
