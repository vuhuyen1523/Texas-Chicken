require('dotenv').config();
const express = require("express");
const app = express();
const port = process.env.PORT;
const nodemailer = require("nodemailer");
const cors = require("cors");
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");
const bodyParser = require("body-parser");
const jwt = require("jsonwebtoken");
const SECRET_KEY = process.env.SECRET_KEY;
const multer = require("multer");
const path = require("path");
const moment = require('moment');
const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET;

const vnpayConfig = {
  vnp_TmnCode: process.env.VNP_TMN_CODE,
  vnp_HashSecret: process.env.VNP_HASH_SECRET,
  vnp_Url: process.env.VNP_URL,
  vnp_ReturnUrl: process.env.VNP_RETURN_URL
};

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: process.env.DB_CONNECTION_LIMIT,
  connectTimeout: process.env.DB_CONNECT_TIMEOUT
});

module.exports = pool;

// Test connection pool
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Lỗi kết nối database:', err);
    return;
  }
  console.log('Kết nối database thành công!');
  connection.release(); // Trả connection về pool
});

app.use(express.static("uploads"));
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["POST", "GET", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

const isImage = (req, file, callback) => {
  if (file.mimetype.startsWith("image")) {
    callback(null, true);
  } else {
    callback(null, Error("Only image is allowed"));
  }
};

const newsStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/news");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);
  },
});
const uploads = multer({
  storage: newsStorage,
  fileFilter: isImage, 
  dest: "uploads/news",
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/product");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: isImage,
  dest: "uploads/product",
});

const Avatarstorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadss = multer({
  storage: Avatarstorage,
  fileFilter: isImage,
  dest: "uploads/avatars",
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.post("/kiemtraemail", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Thiếu email" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM user_account WHERE user_email = ?",
      [email]
    );

    res.json({ exists: rows[0].count > 0 });
  } catch (error) {
    console.error("Lỗi kiểm tra email:", error);
    res.status(500).json({ error: "Lỗi server" });
  }
});

const saltRounds = 10;
app.post("/dangky", async (req, res) => {
  const { user_name, user_email, user_pass } = req.body;

  if (!user_name || !user_email || !user_pass) {
    return res.status(400).json({ error: "Thiếu thông tin đăng ký" });
  }

  try {
    // kiểm tra email tồn tại
    const [check] = await pool.query(
      "SELECT id FROM user_account WHERE user_email = ?",
      [user_email]
    );

    if (check.length > 0) {
      return res.status(409).json({ error: "Email đã tồn tại" });
    }

    // mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(user_pass.toString(), saltRounds);

    // insert user
    const [result] = await pool.query(
      "INSERT INTO user_account (user_name, user_email, user_pass) VALUES (?, ?, ?)",
      [user_name, user_email, hashedPassword]
    );

    res.json({
      message: "Đăng ký thành công",
      userId: result.insertId
    });
  } catch (error) {
    console.error("Lỗi đăng ký:", error);
    res.status(500).json({ error: "Lỗi server" });
  }
});

app.post("/dangnhap", async (req, res) => {
  const { user_email, user_pass } = req.body;

  if (!user_email || !user_pass) {
    return res.status(400).json({ auth: false, message: "Thiếu thông tin" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM user_account WHERE user_email = ?",
      [user_email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ auth: false, message: "Email không tồn tại" });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(user_pass, user.user_pass);

    if (!isMatch) {
      return res.status(401).json({ auth: false, message: "Sai mật khẩu" });
    }

    const token = jwt.sign(
      { 
        userId: user.id,
        userEmail: user.user_email,
        userName: user.user_name
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // ✅ THÀNH CÔNG
    res.status(200).json({
      auth: true,
      token: token,
      userId: user.id,
      userEmail: user.user_email,
      userName: user.user_name
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(500).json({ auth: false, message: "Lỗi server" });
  }
});

app.post("/capnhatmatkhau", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({ error: "Thiếu thông tin" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id FROM user_account WHERE user_email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Email không tồn tại" });
    }

    const hashedPassword = await bcrypt.hash(
      newPassword.toString(),
      saltRounds
    );

    const [result] = await pool.query(
      "UPDATE user_account SET user_pass = ? WHERE user_email = ?",
      [hashedPassword, email]
    );

    if (result.affectedRows > 0) {
      res.json({
        status: "Thành công",
        message: "Cập nhật mật khẩu thành công"
      });
    } else {
      res.status(400).json({ error: "Cập nhật thất bại" });
    }
  } catch (error) {
    console.error("Lỗi cập nhật mật khẩu:", error);
    res.status(500).json({ error: "Lỗi server" });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      auth: false,
      message: "Thiếu email hoặc mật khẩu"
    });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM employ_account WHERE account_email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        auth: false,
        message: "Email hoặc mật khẩu không đúng"
      });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.account_pass);

    if (!isMatch) {
      return res.status(401).json({
        auth: false,
        message: "Email hoặc mật khẩu không đúng"
      });
    }

    const token = jwt.sign(
      { id: user.account_id, role: user.account_role },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    res.json({
      auth: true,
      token,
      role: user.account_role
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

app.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Vui lòng điền đầy đủ thông tin"
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Mật khẩu phải ít nhất 6 ký tự"
    });
  }

  try {
    const [rows] = await pool.query(
      "SELECT account_id FROM employ_account WHERE account_email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Email không tồn tại"
      });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE employ_account SET account_pass = ? WHERE account_email = ?",
      [hashed, email]
    );

    res.json({
      success: true,
      message: "Đặt lại mật khẩu thành công! Vui lòng đăng nhập lại."
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Lỗi server"
    });
  }
});

// function sendEmail(email) {
//   return new Promise((resolve, reject) => {
//     var transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: {
//         user: process.env.MAIL_USER,
//         pass: process.env.MAIL_PASS,
//       },
//     });

//     const mailOptions = {
//       from: process.env.MAIL_USER,
//       to: email,
//       subject: "Cảm ơn bạn đã đăng ký nhận thông tin ưu đãi!",
//       text: "Chúng tôi sẽ gửi cho bạn thông tin ưu đãi sớm nhất có thể.",
//     };

//     transporter.sendMail(mailOptions, function (error, info) {
//       if (error) {
//         console.log(error);
//         return reject({ message: "Lỗi khi gửi email" });
//       }
//       return resolve({ message: "Email đã được gửi" });
//     });
//   });
// }

// app.post("/send_email", (req, res) => {
//   const { email } = req.body;
//   if (!email) {
//     return res.status(400).send("Email không được bỏ trống");
//   }
//   sendEmail(email)
//     .then((response) => res.send(response.message))
//     .catch((error) => res.status(500).send(error.message));
// });

function sendFeedback(respon_email, subject, text) {
  return new Promise((resolve, reject) => {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    const mailConfig = {
      from: respon_email,
      to: process.env.MAIL_USER,
      subject,
      text,
    };

    transporter.sendMail(mailConfig, (error) => {
      if (error) {
        console.error("Lỗi gửi mail:", error);
        reject({ message: "Lỗi khi gửi email" });
      } else {
        resolve({ message: "Email đã được gửi" });
      }
    });
  });
}

app.post("/send_mail", async (req, res) => {
  const { mail, fullname, phone, message } = req.body;

  if (!mail || !fullname || !phone || !message) {
    return res.status(400).send("Thông tin không được bỏ trống");
  }

  const subject = `Thông tin từ ${fullname} - ${phone}`;
  const text = message;

  try {
    const response = await sendFeedback(mail, subject, text);
    res.send(response.message);
  } catch (error) {
    res.status(500).send(error.message);
  }
});


app.get("/api/clients/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        ua.id,
        ua.user_name AS name,
        ua.user_email AS email,
        ud.user_phone AS phone,
        ud.user_gender AS gender,
        ud.user_birth AS birth,
        ud.user_address AS address,
        ud.user_image AS image
      FROM user_account ua
      LEFT JOIN user_detail ud ON ua.id = ud.user_id
      WHERE ua.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Client not found" });
    }

    const client = rows[0];

    // format ngày sinh yyyy-mm-dd
    if (client.birth) {
      const d = new Date(client.birth);
      client.birth = `${d.getFullYear()}-${String(
        d.getMonth() + 1
      ).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    res.json(client);
  } catch (error) {
    console.error("Error fetching client:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.post("/api/clients", async (req, res) => {
  const { email, phone, gender, birth, address } = req.body;

  try {
    const [result] = await pool.query(
      `
      INSERT INTO user_detail (user_id, user_address, user_phone, user_gender, user_birth)
      VALUES ((SELECT id FROM user_account WHERE user_email = ?), ?, ?, ?, ?)
      `,
      [email, address, phone, gender, birth]
    );

    res.status(201).json({ message: "User added successfully!" });
  } catch (error) {
    console.error("Error adding client:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.put("/api/clients/:id", async (req, res) => {
  const { id } = req.params;
  const { name, phone, gender, birth, address } = req.body;

  try {
    const [detail] = await pool.query(
      "SELECT user_id FROM user_detail WHERE user_id = ?",
      [id]
    );

    if (detail.length === 0) {
      // insert user_detail
      await pool.query(
        `
        INSERT INTO user_detail (user_id, user_address, user_phone, user_gender, user_birth)
        VALUES (?, ?, ?, ?, ?)
        `,
        [id, address, phone, gender, birth]
      );
    } else {
      // update user_detail
      await pool.query(
        `
        UPDATE user_detail
        SET user_address = ?, user_phone = ?, user_gender = ?, user_birth = ?
        WHERE user_id = ?
        `,
        [address, phone, gender, birth, id]
      );
    }

    // update tên
    await pool.query(
      "UPDATE user_account SET user_name = ? WHERE id = ?",
      [name, id]
    );

    res.json({ message: "User updated successfully!" });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.put("/api/clients/:id/password", async (req, res) => {
  const { id } = req.params;
  const { currentPassword, newPassword } = req.body;

  try {
    const [rows] = await pool.query(
      "SELECT user_pass FROM user_account WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      rows[0].user_pass
    );

    if (!isMatch) {
      return res.status(400).json({ error: "Mật khẩu hiện tại không đúng!" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE user_account SET user_pass = ? WHERE id = ?",
      [hashedPassword, id]
    );

    res.json({ message: "Password updated successfully!" });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/clients/:id/upload-image", uploadss.single("image"), async (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const imageUrl = `/uploads/avatars/${req.file.filename}`;

  try {
    const [rows] = await pool.query(
      "SELECT user_id FROM user_detail WHERE user_id = ?",
      [id]
    );

    if (rows.length === 0) {
      await pool.query(
        "INSERT INTO user_detail (user_id, user_image) VALUES (?, ?)",
        [id, imageUrl]
      );
    } else {
      await pool.query(
        "UPDATE user_detail SET user_image = ? WHERE user_id = ?",
        [imageUrl, id]
      );
    }

    res.json({ message: "Image uploaded successfully!", imageUrl });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ error: "Database query error" });
  }
});


// GET - Lấy tất cả coupon
app.get('/api/coupons', async (req, res) => {
  try {
    const [results] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(results);
  } catch (error) {
    console.error('Error fetching coupons:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách mã giảm giá' });
  }
});

// GET - Lấy coupon theo ID
app.get('/api/coupons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [results] = await pool.query('SELECT * FROM coupons WHERE coupon_id = ?', [id]);
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json(results[0]);
  } catch (error) {
    console.error('Error fetching coupon:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thông tin mã giảm giá' });
  }
});

// POST - Thêm coupon mới
app.post('/api/coupons', async (req, res) => {
  try {
    const { 
      coupon_code, 
      coupon_description, 
      discount_type, 
      discount_value, 
      min_order_amount,
      max_discount_amount,
      usage_limit,
      start_date, 
      end_date,
      is_active
    } = req.body;
    
    // Validation
    if (!coupon_code || !discount_type || !discount_value || !start_date || !end_date) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }
    
    if (discount_value <= 0) {
      return res.status(400).json({ error: 'Giá trị giảm giá phải lớn hơn 0' });
    }
    
    if (discount_type === 'percentage' && discount_value > 100) {
      return res.status(400).json({ error: 'Phần trăm giảm giá không được vượt quá 100%' });
    }
    
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ error: 'Ngày bắt đầu phải trước ngày kết thúc' });
    }
    
    // Kiểm tra mã coupon đã tồn tại chưa
    const [existing] = await pool.query('SELECT * FROM coupons WHERE coupon_code = ?', [coupon_code]);
    
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Mã giảm giá đã tồn tại' });
    }
    
    // Thêm coupon mới
    const sql = `
      INSERT INTO coupons (
        coupon_code, coupon_description, discount_type, discount_value, 
        min_order_amount, max_discount_amount, usage_limit, 
        start_date, end_date, is_active
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.query(sql, [
      coupon_code, 
      coupon_description || null, 
      discount_type, 
      discount_value,
      min_order_amount || 0,
      max_discount_amount || null,
      usage_limit || null,
      start_date, 
      end_date,
      is_active !== undefined ? is_active : 1
    ]);
    
    res.status(201).json({
      coupon_id: result.insertId,
      coupon_code,
      coupon_description,
      discount_type,
      discount_value,
      min_order_amount: min_order_amount || 0,
      max_discount_amount: max_discount_amount || null,
      usage_limit: usage_limit || null,
      used_count: 0,
      start_date,
      end_date,
      is_active: is_active !== undefined ? is_active : 1,
      message: 'Thêm mã giảm giá thành công'
    });
  } catch (error) {
    console.error('Error adding coupon:', error);
    res.status(500).json({ error: 'Lỗi khi thêm mã giảm giá' });
  }
});

// PUT - Cập nhật coupon
app.put('/api/coupons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      coupon_code, 
      coupon_description, 
      discount_type, 
      discount_value, 
      min_order_amount,
      max_discount_amount,
      usage_limit,
      start_date, 
      end_date,
      is_active
    } = req.body;
    
    // Validation
    if (!coupon_code || !discount_type || !discount_value || !start_date || !end_date) {
      return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
    }
    
    if (discount_value <= 0) {
      return res.status(400).json({ error: 'Giá trị giảm giá phải lớn hơn 0' });
    }
    
    if (discount_type === 'percentage' && discount_value > 100) {
      return res.status(400).json({ error: 'Phần trăm giảm giá không được vượt quá 100%' });
    }
    
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ error: 'Ngày bắt đầu phải trước ngày kết thúc' });
    }
    
    // Kiểm tra mã coupon đã tồn tại chưa (trừ chính nó)
    const [existing] = await pool.query(
      'SELECT * FROM coupons WHERE coupon_code = ? AND coupon_id != ?', 
      [coupon_code, id]
    );
    
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Mã giảm giá đã tồn tại' });
    }
    
    // Cập nhật coupon
    const sql = `
      UPDATE coupons 
      SET coupon_code = ?, coupon_description = ?, discount_type = ?, 
          discount_value = ?, min_order_amount = ?, max_discount_amount = ?,
          usage_limit = ?, start_date = ?, end_date = ?, is_active = ?
      WHERE coupon_id = ?
    `;
    
    const [result] = await pool.query(sql, [
      coupon_code, 
      coupon_description || null, 
      discount_type, 
      discount_value,
      min_order_amount || 0,
      max_discount_amount || null,
      usage_limit || null,
      start_date, 
      end_date,
      is_active !== undefined ? is_active : 1,
      id
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json({
      coupon_id: id,
      message: 'Cập nhật mã giảm giá thành công'
    });
  } catch (error) {
    console.error('Error updating coupon:', error);
    res.status(500).json({ error: 'Lỗi khi cập nhật mã giảm giá' });
  }
});

// DELETE - Xóa coupon
app.delete('/api/coupons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM coupons WHERE coupon_id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json({ message: 'Xóa mã giảm giá thành công' });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    res.status(500).json({ error: 'Lỗi khi xóa mã giảm giá' });
  }
});

// GET - Lấy coupon đang hoạt động
app.get('/api/coupons/active/now', async (req, res) => {
  try {
    const sql = `
      SELECT * FROM coupons 
      WHERE is_active = 1 
      AND NOW() BETWEEN start_date AND end_date
      AND (usage_limit IS NULL OR used_count < usage_limit)
      ORDER BY discount_value DESC
    `;
    
    const [results] = await pool.query(sql);
    res.json(results);
  } catch (error) {
    console.error('Error fetching active coupons:', error);
    res.status(500).json({ error: 'Lỗi khi lấy danh sách mã giảm giá đang hoạt động' });
  }
});

// POST - Validate và apply coupon
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { coupon_code, order_amount, user_id } = req.body;
    
    if (!coupon_code || !order_amount) {
      return res.status(400).json({ error: 'Thiếu thông tin mã giảm giá hoặc giá trị đơn hàng' });
    }
    
    const sql = `
      SELECT * FROM coupons 
      WHERE coupon_code = ? 
      AND is_active = 1
      AND NOW() BETWEEN start_date AND end_date
      AND (usage_limit IS NULL OR used_count < usage_limit)
    `;
    
    const [results] = await pool.query(sql, [coupon_code]);
    
    if (results.length === 0) {
      return res.status(404).json({ 
        valid: false, 
        message: 'Mã giảm giá không hợp lệ, đã hết hạn hoặc đã hết lượt sử dụng' 
      });
    }
    
    const coupon = results[0];
    
    // Kiểm tra giá trị đơn hàng tối thiểu
    if (order_amount < coupon.min_order_amount) {
      return res.status(400).json({
        valid: false,
        message: `Đơn hàng phải từ ${coupon.min_order_amount.toLocaleString('vi-VN')}đ trở lên`
      });
    }
    
    // Tính toán số tiền giảm
    let discount_amount = 0;
    if (coupon.discount_type === 'percentage') {
      discount_amount = (order_amount * coupon.discount_value) / 100;
      // Áp dụng giới hạn giảm tối đa nếu có
      if (coupon.max_discount_amount && discount_amount > coupon.max_discount_amount) {
        discount_amount = coupon.max_discount_amount;
      }
    } else {
      discount_amount = coupon.discount_value;
    }
    
    // Kiểm tra user đã dùng coupon này chưa (nếu có user_id)
    let has_used = false;
    if (user_id) {
      const [usageResults] = await pool.query(
        'SELECT * FROM coupon_usage WHERE coupon_id = ? AND user_id = ?',
        [coupon.coupon_id, user_id]
      );
      has_used = usageResults.length > 0;
    }
    
    res.json({ 
      valid: true, 
      coupon: {
        ...coupon,
        discount_amount: Math.round(discount_amount),
        final_amount: Math.round(order_amount - discount_amount)
      },
      has_used,
      message: 'Mã giảm giá hợp lệ'
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({ error: 'Lỗi khi kiểm tra mã giảm giá' });
  }
});

// POST - Ghi nhận việc sử dụng coupon
app.post('/api/coupons/use', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { coupon_id, user_id, order_id, discount_amount } = req.body;
    
    if (!coupon_id || !user_id || !discount_amount) {
      return res.status(400).json({ error: 'Thiếu thông tin cần thiết' });
    }
    
    await connection.beginTransaction();
    
    // Thêm vào bảng coupon_usage
    const insertUsageSql = `
      INSERT INTO coupon_usage (coupon_id, user_id, order_id, discount_amount) 
      VALUES (?, ?, ?, ?)
    `;
    
    await connection.query(insertUsageSql, [coupon_id, user_id, order_id, discount_amount]);
    
    // Cập nhật used_count
    const updateCountSql = 'UPDATE coupons SET used_count = used_count + 1 WHERE coupon_id = ?';
    await connection.query(updateCountSql, [coupon_id]);
    
    await connection.commit();
    
    res.json({ message: 'Đã áp dụng mã giảm giá thành công' });
  } catch (error) {
    await connection.rollback();
    console.error('Error recording coupon usage:', error);
    res.status(500).json({ error: 'Lỗi khi ghi nhận sử dụng mã giảm giá' });
  } finally {
    connection.release();
  }
});

// GET - Lịch sử sử dụng coupon của user
app.get('/api/coupons/usage/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const sql = `
      SELECT cu.*, c.coupon_code, c.coupon_description, c.discount_type, c.discount_value
      FROM coupon_usage cu
      JOIN coupons c ON cu.coupon_id = c.coupon_id
      WHERE cu.user_id = ?
      ORDER BY cu.used_at DESC
    `;
    
    const [results] = await pool.query(sql, [user_id]);
    res.json(results);
  } catch (error) {
    console.error('Error fetching coupon usage:', error);
    res.status(500).json({ error: 'Lỗi khi lấy lịch sử sử dụng mã giảm giá' });
  }
});

// GET - Thống kê sử dụng coupon
app.get('/api/coupons/statistics/:coupon_id', async (req, res) => {
  try {
    const { coupon_id } = req.params;
    
    const sql = `
      SELECT 
        c.*,
        COUNT(cu.usage_id) as total_uses,
        COALESCE(SUM(cu.discount_amount), 0) as total_discount_given,
        COUNT(DISTINCT cu.user_id) as unique_users
      FROM coupons c
      LEFT JOIN coupon_usage cu ON c.coupon_id = cu.coupon_id
      WHERE c.coupon_id = ?
      GROUP BY c.coupon_id
    `;
    
    const [results] = await pool.query(sql, [coupon_id]);
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json(results[0]);
  } catch (error) {
    console.error('Error fetching coupon statistics:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thống kê mã giảm giá' });
  }
});

// PATCH - Toggle trạng thái active/inactive
app.patch('/api/coupons/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(
      'UPDATE coupons SET is_active = NOT is_active WHERE coupon_id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json({ message: 'Đã thay đổi trạng thái mã giảm giá' });
  } catch (error) {
    console.error('Error toggling coupon status:', error);
    res.status(500).json({ error: 'Lỗi khi thay đổi trạng thái mã giảm giá' });
  }
});

// DELETE - Xóa coupon usage khi hủy đơn hàng
app.delete('/api/coupons/usage/:order_id', async (req, res) => {
  try {
    const { order_id } = req.params;
    
    const [result] = await pool.query(
      'DELETE FROM coupon_usage WHERE order_id = ?',
      [order_id]
    );
    
    res.json({ 
      message: 'Đã xóa thông tin sử dụng coupon',
      deleted: result.affectedRows 
    });
  } catch (error) {
    console.error('Error deleting coupon usage:', error);
    res.status(500).json({ error: 'Lỗi khi xóa thông tin sử dụng coupon' });
  }
});

// PATCH - Giảm used_count khi hủy đơn (trả lại lượt sử dụng)
app.patch('/api/coupons/:id/decrease-count', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(
      'UPDATE coupons SET used_count = GREATEST(0, used_count - 1) WHERE coupon_id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy mã giảm giá' });
    }
    
    res.json({ message: 'Đã giảm số lần sử dụng coupon' });
  } catch (error) {
    console.error('Error decreasing coupon count:', error);
    res.status(500).json({ error: 'Lỗi khi giảm số lần sử dụng' });
  }
});

// GET - Lấy coupon theo order_id (để kiểm tra đơn hàng có dùng coupon không)
app.get('/api/coupons/by-order/:order_id', async (req, res) => {
  try {
    const { order_id } = req.params;
    
    const sql = `
      SELECT cu.*, c.coupon_code, c.discount_type, c.discount_value
      FROM coupon_usage cu
      JOIN coupons c ON cu.coupon_id = c.coupon_id
      WHERE cu.order_id = ?
    `;
    
    const [results] = await pool.query(sql, [order_id]);
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Đơn hàng này không sử dụng coupon' });
    }
    
    res.json(results[0]);
  } catch (error) {
    console.error('Error fetching coupon by order:', error);
    res.status(500).json({ error: 'Lỗi khi lấy thông tin coupon' });
  }
});


app.get("/api/orders/customer/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const [orders] = await pool.query(
      `
      SELECT 
        o.*,
        DATE_FORMAT(o.order_date, '%Y-%m-%d %H:%i:%s') as order_date
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.order_date DESC
      `,
      [userId]
    );

    // Lấy order items cho mỗi đơn hàng
    for (let order of orders) {
      const [items] = await pool.query(
        `
        SELECT 
          oi.*,
          p.product_image
        FROM order_items oi
        LEFT JOIN product p ON oi.product_id = p.product_id
        WHERE oi.order_id = ?
        `,
        [order.order_id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

// API để lấy chi tiết một đơn hàng cụ thể (optional)
app.get('/api/orders/:orderId', async (req, res) => {
  const orderId = req.params.orderId;

  try {
    // Lấy thông tin đơn hàng
    const [orders] = await pool.query(
      `SELECT 
        order_id,,
        order_date,
        customer_name,
        customer_phone,
        total_amount,
        payment_method,
        payment_status,
        order_status
      FROM orders
      WHERE order_id = ?`,
      [orderId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    const order = orders[0];

    // Lấy chi tiết sản phẩm
    const [items] = await pool.query(
      `SELECT 
        oi.order_item_id,
        oi.product_id,
        oi.quantity,
        oi.selected_options,
        oi.price,
        oi.total_price,
        p.product_name,
        p.product_image
      FROM order_items oi
      LEFT JOIN product p ON oi.product_id = p.product_id
      WHERE oi.order_id = ?`,
      [orderId]
    );
    
    order.items = items;

    res.json(order);
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ 
      error: 'Không thể lấy thông tin đơn hàng',
      details: error.message 
    });
  }
});

// API để hủy đơn hàng (optional - nếu cho phép khách hàng hủy)
app.put('/api/orders/:orderId/cancel', async (req, res) => {
  const orderId = req.params.orderId;
  const customerId = req.body.customerId; // Để xác thực

  try {
    // Kiểm tra đơn hàng có thuộc về khách hàng này không
    const [orders] = await pool.query(
      'SELECT order_id, order_status, user_id FROM orders WHERE order_id = ?',
      [orderId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    const order = orders[0];

    // Chỉ cho phép hủy đơn hàng đang chờ xác nhận
    if (order.order_status !== 'pending') {
      return res.status(400).json({ 
        error: 'Không thể hủy đơn hàng đã được xác nhận hoặc đang giao' 
      });
    }

    // Cập nhật trạng thái đơn hàng
    await pool.query(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      ['cancelled', orderId]
    );

    res.json({ 
      success: true, 
      message: 'Đã hủy đơn hàng thành công' 
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ 
      error: 'Không thể hủy đơn hàng',
      details: error.message 
    });
  }
});


// GET all customers (cập nhật để lấy cả user_image)
app.get('/api/customers', async (req, res) => {
  try {
    const [customers] = await pool.query(
      `SELECT 
        ua.id,
        ua.user_name,
        ua.user_email,
        COALESCE(ud.user_address, '') as user_address,
        COALESCE(ud.user_phone, '') as user_phone,
        COALESCE(ud.user_gender, 'Chưa cập nhật') as user_gender,
        ud.user_birth,
        ud.user_image
      FROM user_account ua
      LEFT JOIN user_detail ud ON ua.id = ud.user_id
      ORDER BY ua.id DESC`
    );

    res.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ 
      error: 'Lỗi khi lấy danh sách khách hàng',
      message: error.message 
    });
  }
});

app.get('/api/customers/:id/orders', async (req, res) => {
  const { id } = req.params;
  
  try {
    // Lấy tất cả đơn hàng
    const [orders] = await pool.query(
      `SELECT 
        order_id,
        order_date,
        total_amount,
        payment_status,
        order_status
      FROM orders
      WHERE user_id = ?
      ORDER BY order_date DESC`,
      [id]
    );

    // Tổng đơn hàng: đếm TẤT CẢ
    const [orderCount] = await pool.query(
      `SELECT COUNT(*) as totalOrders
      FROM orders
      WHERE user_id = ?`,
      [id]
    );

    // Tổng chi tiêu: chỉ tính các đơn KHÔNG PHẢI "Hoàn tiền"
    const [spentAmount] = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) as totalSpent
      FROM orders
      WHERE user_id = ? AND payment_status != 'Hoàn tiền'`,
      [id]
    );

    res.json({
      orders: orders,
      totalOrders: orderCount[0].totalOrders,
      totalSpent: spentAmount[0].totalSpent
    });
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    res.status(500).json({ 
      error: 'Lỗi khi lấy đơn hàng',
      message: error.message 
    });
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM user_account WHERE id = ?", [id]);
    res.json({ message: "Customer deleted successfully!" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    res.status(500).json({ error: "Database query error" });
  }
});


app.get("/api/category", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM category");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.post("/api/category", async (req, res) => {
  const { category_name } = req.body;

  try {
    const [result] = await pool.query(
      "INSERT INTO category (category_name) VALUES (?)",
      [category_name]
    );

    res.json({
      category_id: result.insertId,
      category_name
    });
  } catch (error) {
    console.error("Error adding category:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.put("/api/category/:id", async (req, res) => {
  const { id } = req.params;
  const { category_name } = req.body;

  try {
    await pool.query(
      "UPDATE category SET category_name = ? WHERE category_id = ?",
      [category_name, id]
    );

    res.json({ message: "Category updated successfully!" });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.delete("/api/category/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      "DELETE FROM category WHERE category_id = ?",
      [id]
    );

    res.json({ message: "Category deleted successfully!" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: "Database query error" });
  }
});


app.get("/api/thucdon/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        product_id,
        product_image,
        product_name,
        product_price,
        product_description,
        product_status
      FROM product
      WHERE product_id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching product details:", error);
    res.status(500).json({ error: "Error fetching product details" });
  }
});


app.get("/api/product-options/:productId", async (req, res) => {
  const { productId } = req.params;

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        og.group_id,
        og.group_name,
        o.option_id,
        o.option_name,
        CAST(o.option_price AS DECIMAL(10,2)) AS option_price
      FROM product_option_groups pog
      JOIN option_groups og ON pog.group_id = og.group_id
      JOIN options o ON og.group_id = o.group_id
      WHERE pog.product_id = ?
      ORDER BY og.group_id, o.option_id
      `,
      [productId]
    );

    const groupedOptions = {};
    rows.forEach(row => {
      if (!groupedOptions[row.group_id]) {
        groupedOptions[row.group_id] = {
          group_id: row.group_id,
          group_name: row.group_name,
          options: []
        };
      }

      groupedOptions[row.group_id].options.push({
        option_id: row.option_id,
        option_name: row.option_name,
        option_price: parseFloat(row.option_price) || 0
      });
    });

    res.json(Object.values(groupedOptions));
  } catch (error) {
    console.error("Error fetching options:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/related-products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // lấy category của sản phẩm hiện tại
    const [[product]] = await pool.query(
      "SELECT category_id FROM product WHERE product_id = ?",
      [id]
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const categoryId = product.category_id;

    // sản phẩm cùng category
    const [sameCategory] = await pool.query(
      `
      SELECT *
      FROM product
      WHERE category_id = ? AND product_id != ?
      LIMIT 4
      `,
      [categoryId, id]
    );

    if (sameCategory.length >= 4) {
      return res.json(sameCategory);
    }

    const remaining = 4 - sameCategory.length;

    // lấy thêm sản phẩm khác category
    const [otherProducts] = await pool.query(
      `
      SELECT *
      FROM product
      WHERE category_id != ? AND product_id != ?
      LIMIT ?
      `,
      [categoryId, id, remaining]
    );

    res.json([...sameCategory, ...otherProducts]);
  } catch (error) {
    console.error("Error fetching related products:", error);
    res.status(500).json({ error: "Related query error" });
  }
});


app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.product_id, 
        p.product_image, 
        p.product_name, 
        p.product_price, 
        p.product_status,
        p.product_description,
        p.category_id,
        c.category_name,
        p.product_display
      FROM product p
      JOIN category c ON p.category_id = c.category_id
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Database query error" });
  }
});

app.post("/api/products", upload.single("image"), async (req, res) => {
  try {
    const {
      product_name,
      product_price,
      product_description,
      category_id
    } = req.body;

    const image = req.file ? req.file.filename : null;

    if (!product_name || !product_price || !category_id) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // ✅ Kiểm tra trùng tên
    const [existing] = await pool.query(
      'SELECT * FROM product WHERE LOWER(TRIM(product_name)) = LOWER(TRIM(?))',
      [product_name]
    );
    
    if (existing.length > 0) {
      return res.status(409).json({ 
        message: 'Tên sản phẩm đã tồn tại!' 
      });
    }

    await pool.query(
      `
      INSERT INTO product 
      (product_image, product_name, product_price, product_description, category_id) 
      VALUES (?, ?, ?, ?, ?)
      `,
      [image, product_name, product_price, product_description, category_id]
    );

    res.status(201).json({ message: "Product added successfully" });
  } catch (error) {
    console.error("Lỗi thêm sản phẩm:", error);
    res.status(500).json({ message: "Đã xảy ra lỗi khi thêm sản phẩm" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      "DELETE FROM product WHERE product_id = ?",
      [id]
    );

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Xóa sản phẩm thất bại" });
  }
});

app.put("/api/products/:id", upload.single("image"), async (req, res) => {
  const { id } = req.params;
  const {
    product_name,
    product_price,
    product_status,
    product_description,
    category_id,
    product_display
  } = req.body;

  // ✅ Kiểm tra trùng tên (trừ chính nó)
  const [existing] = await pool.query(
    'SELECT * FROM product WHERE LOWER(TRIM(product_name)) = LOWER(TRIM(?)) AND product_id != ?',
    [product_name, id]
  );
  
  if (existing.length > 0) {
    return res.status(409).json({ 
      message: 'Tên sản phẩm đã tồn tại!' 
    });
  }

  const image = req.file ? req.file.filename : null;

  try {
    if (image) {
      // cập nhật có ảnh mới
      await pool.query(
        `
        UPDATE product 
        SET product_image = ?, 
            product_name = ?, 
            product_price = ?, 
            product_status = ?, 
            product_description = ?, 
            category_id = ?, 
            product_display = ?
        WHERE product_id = ?
        `,
        [
          image,
          product_name,
          product_price,
          product_status,
          product_description,
          category_id,
          product_display,
          id
        ]
      );
    } else {
      // cập nhật không đổi ảnh
      await pool.query(
        `
        UPDATE product 
        SET product_name = ?, 
            product_price = ?, 
            product_status = ?, 
            product_description = ?, 
            category_id = ?, 
            product_display = ?
        WHERE product_id = ?
        `,
        [
          product_name,
          product_price,
          product_status,
          product_description,
          category_id,
          product_display,
          id
        ]
      );
    }

    res.status(200).json({ message: "Cập nhật sản phẩm thành công!" });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Cập nhật sản phẩm thất bại!" });
  }
});


async function getOrCreateActiveCart(userId) {
  // tìm cart active
  const [cart] = await pool.query(
    `SELECT cart_id FROM cart 
     WHERE user_id = ? AND cart_status = 'active' 
     LIMIT 1`,
    [userId]
  );

  if (cart.length > 0) {
    return cart[0].cart_id;
  }

  // tạo cart mới
  const [result] = await pool.query(
    `INSERT INTO cart (user_id, total_amount, cart_status)
     VALUES (?, 0, 'active')`,
    [userId]
  );

  return result.insertId;
}

app.post("/api/cart/items", async (req, res) => {
  const { user_id, product_id, quantity, selected_options } = req.body;

  if (!user_id || !product_id || quantity < 1) {
    return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // lấy giá sản phẩm
    const [[product]] = await connection.query(
      "SELECT product_price FROM product WHERE product_id = ?",
      [product_id]
    );

    if (!product) {
      throw new Error("Sản phẩm không tồn tại");
    }

    let itemPrice = Number(product.product_price);

    // cộng giá options
    let optionsPrice = 0;
    if (selected_options && Array.isArray(selected_options)) {
      optionsPrice = selected_options.reduce(
        (sum, opt) => sum + (Number(opt.option_price) || 0),
        0
      );
    }

    const totalPrice = (itemPrice + optionsPrice) * quantity;
    const optionsJson = selected_options
      ? JSON.stringify(selected_options)
      : null;

    // lấy hoặc tạo cart
    const cartId = await getOrCreateActiveCart(user_id);

    // thêm item
    await connection.query(
      `INSERT INTO cart_items 
       (cart_id, product_id, quantity, selected_options, total_price)
       VALUES (?, ?, ?, ?, ?)`,
      [cartId, product_id, quantity, optionsJson, totalPrice]
    );

    // cập nhật tổng tiền cart
    await connection.query(
      `UPDATE cart 
       SET total_amount = (
         SELECT COALESCE(SUM(total_price), 0)
         FROM cart_items WHERE cart_id = ?
       )
       WHERE cart_id = ?`,
      [cartId, cartId]
    );

    await connection.commit();

    res.json({ message: "Thêm sản phẩm vào giỏ hàng thành công" });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: "Lỗi thêm vào giỏ hàng" });
  } finally {
    connection.release();
  }
});

app.get("/api/cart/user/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const [items] = await pool.query(
      `
      SELECT 
        ci.cart_item_id,
        p.product_id,
        p.product_name,
        p.product_image,
        p.product_price,
        ci.quantity,
        ci.selected_options,
        ci.total_price
      FROM cart_items ci
      JOIN cart c ON ci.cart_id = c.cart_id
      JOIN product p ON ci.product_id = p.product_id
      WHERE c.user_id = ? AND c.cart_status = 'active'
      ORDER BY ci.cart_item_id DESC
      `,
      [userId]
    );

    const [cart] = await pool.query(
      `SELECT total_amount FROM cart 
       WHERE user_id = ? AND cart_status = 'active'
       LIMIT 1`,
      [userId]
    );

    res.json({
      cart_items: items.map(item => ({
        ...item,
        selected_options: item.selected_options
          ? JSON.parse(item.selected_options)
          : [],
      })),
      total_amount: cart[0]?.total_amount || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi lấy giỏ hàng" });
  }
});

app.put("/api/cart/items/:id", async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (quantity < 1) {
    return res.status(400).json({ message: "Số lượng không hợp lệ" });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [[item]] = await connection.query(
      `
      SELECT ci.cart_id, p.product_price, ci.selected_options
      FROM cart_items ci
      JOIN product p ON ci.product_id = p.product_id
      WHERE ci.cart_item_id = ?
      `,
      [id]
    );

    if (!item) throw new Error("Item không tồn tại");

    let price = Number(item.product_price);
    if (item.selected_options) {
      const options = JSON.parse(item.selected_options);
      price += options.reduce(
        (sum, opt) => sum + (Number(opt.option_price) || 0),
        0
      );
    }

    const newTotal = price * quantity;

    await connection.query(
      `UPDATE cart_items SET quantity=?, total_price=? WHERE cart_item_id=?`,
      [quantity, newTotal, id]
    );

    await connection.query(
      `
      UPDATE cart SET total_amount = (
        SELECT COALESCE(SUM(total_price), 0)
        FROM cart_items WHERE cart_id = ?
      ) WHERE cart_id = ?
      `,
      [item.cart_id, item.cart_id]
    );

    await connection.commit();

    res.json({ message: "Cập nhật số lượng thành công" });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật số lượng" });
  } finally {
    connection.release();
  }
});

app.delete("/api/cart/items/:id", async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [[item]] = await connection.query(
      "SELECT cart_id FROM cart_items WHERE cart_item_id = ?",
      [id]
    );

    if (!item) throw new Error("Item không tồn tại");

    await connection.query(
      "DELETE FROM cart_items WHERE cart_item_id = ?",
      [id]
    );

    await connection.query(
      `
      UPDATE cart SET total_amount = (
        SELECT COALESCE(SUM(total_price), 0)
        FROM cart_items WHERE cart_id = ?
      ) WHERE cart_id = ?
      `,
      [item.cart_id, item.cart_id]
    );

    await connection.commit();

    res.json({ message: "Xóa sản phẩm thành công" });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: "Lỗi xóa sản phẩm" });
  } finally {
    connection.release();
  }
});

// Route xóa tất cả sản phẩm trong giỏ hàng của user
app.delete('/api/cart/:userId/clear', async (req, res) => {
  const { userId } = req.params;
  
  try {
    // Lấy cart_id của user
    const [carts] = await pool.query(
      'SELECT cart_id FROM cart WHERE user_id = ? AND cart_status = "active"',
      [userId]
    );
    
    if (carts.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Không tìm thấy giỏ hàng' 
      });
    }
    
    const cartId = carts[0].cart_id;
    
    // Xóa tất cả cart_items của giỏ hàng này
    await pool.query(
      'DELETE FROM cart_items WHERE cart_id = ?',
      [cartId]
    );
    
    // Cập nhật total_amount về 0
    await pool.query(
      'UPDATE cart SET total_amount = 0.00 WHERE cart_id = ?',
      [cartId]
    );
    
    res.json({ 
      success: true, 
      message: 'Đã xóa tất cả sản phẩm khỏi giỏ hàng thành công' 
    });
    
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server khi xóa giỏ hàng',
      error: error.message 
    });
  }
});

// API lấy options cho sản phẩm
app.get("/api/product-options/:productId", async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    return res.status(400).json({ message: "Thiếu productId" });
  }

  try {
    const [rows] = await pool.query(
      `
      SELECT 
        og.group_id,
        og.group_name,
        o.option_id,
        o.option_name,
        CAST(o.option_price AS DECIMAL(10,2)) AS option_price
      FROM product_option_groups pog
      JOIN option_groups og ON pog.group_id = og.group_id
      JOIN options o ON og.group_id = o.group_id
      WHERE pog.product_id = ?
      ORDER BY og.group_id, o.option_id
      `,
      [productId]
    );

    // Nếu không có option
    if (rows.length === 0) {
      return res.json([]);
    }

    // Group options theo group
    const groupedOptions = rows.reduce((acc, row) => {
      if (!acc[row.group_id]) {
        acc[row.group_id] = {
          group_id: row.group_id,
          group_name: row.group_name,
          options: [],
        };
      }

      acc[row.group_id].options.push({
        option_id: row.option_id,
        option_name: row.option_name,
        option_price: Number(row.option_price) || 0,
      });

      return acc;
    }, {});

    res.json(Object.values(groupedOptions));
  } catch (err) {
    console.error("Error fetching product options:", err);
    res.status(500).json({ error: "Fetch product options failed" });
  }
});


app.get("/api/news", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM news ORDER BY news_date DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching news:", err);
    res.status(500).json({ error: "Database query error" });
  }
});

app.post("/api/news", uploads.single("images"), async (req, res) => {
  const { news_title, news_content } = req.body;
  const news_image = req.file?.filename || null;
  const news_date = new Date();

  if (!news_title || !news_content) {
    return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
  }

  try {
    const [result] = await pool.query(
      `
      INSERT INTO news (news_image, news_title, news_content, news_date)
      VALUES (?, ?, ?, ?)
      `,
      [news_image, news_title, news_content, news_date]
    );

    res.status(201).json({
      message: "Thêm tin tức thành công!",
      news_id: result.insertId,
      news_image,
      news_title,
      news_content,
      news_date,
    });
  } catch (err) {
    console.error("Error inserting news:", err);
    res.status(500).json({ error: "Insert news failed" });
  }
});

app.put("/api/news/:id", uploads.single("images"), async (req, res) => {
  const { id } = req.params;
  const { news_title, news_content, news_display } = req.body;
  const news_image = req.file?.filename || null;

  if (!news_title || !news_content) {
    return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
  }

  try {
    let sql, values;

    if (news_image) {
      sql = `
        UPDATE news
        SET news_image = ?, news_title = ?, news_content = ?, news_display = ?
        WHERE news_id = ?
      `;
      values = [news_image, news_title, news_content, news_display, id];
    } else {
      sql = `
        UPDATE news
        SET news_title = ?, news_content = ?, news_display = ?
        WHERE news_id = ?
      `;
      values = [news_title, news_content, news_display, id];
    }

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tin tức không tồn tại" });
    }

    res.json({ message: "Cập nhật tin tức thành công!" });
  } catch (err) {
    console.error("Error updating news:", err);
    res.status(500).json({ error: "Update news failed" });
  }
});

app.delete("/api/news/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      "DELETE FROM news WHERE news_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tin tức không tồn tại" });
    }

    res.json({ message: "Xóa tin tức thành công" });
  } catch (err) {
    console.error("Error deleting news:", err);
    res.status(500).json({ error: "Delete news failed" });
  }
});

app.get("/api/tintuc/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      `
      SELECT news_id, news_title, news_image, news_content, news_date
      FROM news
      WHERE news_id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Tin tức không tồn tại" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching news detail:", err);
    res.status(500).json({ error: "Fetch news detail failed" });
  }
});


app.get("/api/orders", async (req, res) => {
  try {
    const [orders] = await pool.query(
      `
      SELECT 
        o.*,
        DATE_FORMAT(o.order_date, '%Y-%m-%d %H:%i:%s') as order_date
      FROM orders o
      ORDER BY o.order_date DESC
      `
    );

    // Lấy order items cho mỗi đơn hàng
    for (let order of orders) {
      const [items] = await pool.query(
        `
        SELECT 
          oi.*,
          p.product_image
        FROM order_items oi
        LEFT JOIN product p ON oi.product_id = p.product_id
        WHERE oi.order_id = ?
        `,
        [order.order_id]
      );
      order.order_items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ error: "Database query error" });
  }
});

app.get("/api/orders/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [[order]] = await pool.query(
      "SELECT * FROM orders WHERE order_id = ?",
      [id]
    );

    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
    }

    const [items] = await pool.query(
      `
      SELECT 
        oi.*,
        p.product_name,
        p.product_image
      FROM order_items oi
      JOIN product p ON oi.product_id = p.product_id
      WHERE oi.order_id = ?
    `,
      [id]
    );

    res.json({
      ...order,
      delivery_address: order.shipping_address,
      order_items: items,
    });
  } catch (err) {
    console.error("Error fetching order detail:", err);
    res.status(500).json({ error: "Fetch order detail failed" });
  }
});

// PUT - Cập nhật trạng thái đơn hàng
app.put('/api/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;
    
    // Validate status - phải khớp với ENUM trong database
    const validStatuses = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];
    if (!validStatuses.includes(order_status)) {
      return res.status(400).json({ 
        error: 'Invalid order status',
        validStatuses: validStatuses
      });
    }
    
    const query = `
      UPDATE orders 
      SET order_status = ?
      WHERE order_id = ?
    `;
    
    const [result] = await pool.query(query, [order_status, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ 
      message: 'Order status updated successfully',
      order_id: id,
      order_status: order_status
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// PUT - Cập nhật trạng thái thanh toán
app.put('/api/orders/:id/payment-status', async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;
    
    // Validate payment status - phải khớp với ENUM trong database
    const validStatuses = ['Chưa thanh toán', 'Đã thanh toán', 'Hoàn tiền'];
    if (!validStatuses.includes(payment_status)) {
      return res.status(400).json({ 
        error: 'Invalid payment status',
        validStatuses: validStatuses
      });
    }
    
    const query = `
      UPDATE orders 
      SET payment_status = ?
      WHERE order_id = ?
    `;
    
    const [result] = await pool.query(query, [payment_status, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ 
      message: 'Payment status updated successfully',
      order_id: id,
      payment_status: payment_status
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
});

// Trong file routes/orders.js hoặc tương tự
app.put('/api/orders/:orderId/cancel', async (req, res) => {
  const { orderId } = req.params;
  
  try {
    // Kiểm tra trạng thái đơn hàng hiện tại
    const [order] = await pool.query(
      'SELECT order_status FROM orders WHERE order_id = ?',
      [orderId]
    );
    
    if (!order || order.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }
    
    const currentStatus = order[0].order_status;
    
    // Không cho phép hủy nếu đã shipping hoặc delivered
    if (currentStatus === 'shipping' || currentStatus === 'delivered') {
      return res.status(400).json({ 
        error: 'Không thể hủy đơn hàng đang giao hoặc đã giao' 
      });
    }
    
    // Cập nhật trạng thái thành cancelled
    await pool.query(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      ['cancelled', orderId]
    );
    
    res.json({ 
      success: true, 
      message: 'Đơn hàng đã được hủy thành công' 
    });
    
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ error: 'Lỗi khi hủy đơn hàng' });
  }
});

app.delete("/api/orders/:id", async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Xóa order items trước
    await connection.query("DELETE FROM order_items WHERE order_id = ?", [id]);
    
    // Xóa order
    await connection.query("DELETE FROM orders WHERE order_id = ?", [id]);

    await connection.commit();
    res.json({ success: true, message: "Xóa đơn hàng thành công" });
  } catch (error) {
    await connection.rollback();
    console.error("Error deleting order:", error);
    res.status(500).json({ error: "Lỗi khi xóa đơn hàng" });
  } finally {
    connection.release();
  }
});

app.post("/api/donhang", async (req, res) => {
  const {
    user_id,
    fullname,
    phone,
    fullAddress,
    payment,
    cartItems,
    totalAmount
  } = req.body;

  if (
    !user_id ||
    !fullname ||
    !phone ||
    !fullAddress ||
    !payment ||
    !Array.isArray(cartItems) ||
    cartItems.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Thiếu thông tin đơn hàng"
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // ===== SỬA LẠI: TẤT CẢ ĐỀU "Chưa thanh toán" BAN ĐẦU =====
    const paymentStatus = "Chưa thanh toán";
    // ============================================================

    // Insert vào bảng orders
    const [orderResult] = await connection.query(
      `
      INSERT INTO orders (
        user_id,
        customer_name,
        customer_phone,
        shipping_address,
        payment_method,
        payment_status,
        total_amount,
        order_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
      `,
      [user_id, fullname, phone, fullAddress, payment, paymentStatus, totalAmount]
    );

    const orderId = orderResult.insertId;

    // Insert các order items
    for (const item of cartItems) {
      await connection.query(
        `
        INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          quantity,
          selected_options,
          price,
          total_price
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.cart_quantity,
          JSON.stringify(item.selected_options || []),
          item.price,
          item.total_price
        ]
      );
    }
    
    // CHỈ XÓA GIỎ HÀNG NẾU LÀ COD
    if (payment === 'COD') {
      await connection.query(
        `
        DELETE ci FROM cart_items ci
        JOIN cart c ON ci.cart_id = c.cart_id
        WHERE c.user_id = ?
        `,
        [user_id]
      );
    }
    // ==================================================

    await connection.commit();
    res.json({ success: true, order_id: orderId });

  } catch (err) {
    await connection.rollback();
    console.error("Order creation error:", err);
    res.status(500).json({
      success: false,
      message: "Đặt hàng thất bại",
      error: err.message
    });
  } finally {
    connection.release();
  }
});


// Hàm sắp xếp object
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  keys.forEach(key => {
    sorted[key] = obj[key];
  });
  return sorted;
}

// Tạo URL thanh toán
app.post('/api/vnpay/create-payment', (req, res) => {
  try {
    const { amount, orderInfo, orderId } = req.body;

    if (!amount || !orderInfo || !orderId) {
      return res.status(400).json({ success: false, error: 'Thiếu thông tin bắt buộc' });
    }
    if (typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ success: false, error: 'Số tiền không hợp lệ' });
    }

    let ipAddr = req.headers['x-forwarded-for'] || 
                 req.connection.remoteAddress || 
                 req.socket.remoteAddress ||
                 '127.0.0.1';

    // Xử lý IPv6 localhost
    if (ipAddr.includes('::')) {
      ipAddr = '127.0.0.1';
    }

    const date = new Date();
    const createDate = moment(date).format('YYYYMMDDHHmmss');
    const expireDate = moment(date).add(15, 'minutes').format('YYYYMMDDHHmmss');

    let vnp_Params = {
      'vnp_Version': '2.1.0',
      'vnp_Command': 'pay',
      'vnp_TmnCode': vnpayConfig.vnp_TmnCode,
      'vnp_Locale': 'vn',
      'vnp_CurrCode': 'VND',
      'vnp_TxnRef': orderId.toString(),
      'vnp_OrderInfo': orderInfo,
      'vnp_OrderType': 'other',
      'vnp_Amount': Math.round(amount * 100),
      'vnp_ReturnUrl': vnpayConfig.vnp_ReturnUrl,
      'vnp_IpAddr': ipAddr,
      'vnp_CreateDate': createDate,
      'vnp_ExpireDate': expireDate,
      'vnp_BankCode': 'NCB'
    };

    // Sort params
    vnp_Params = sortObject(vnp_Params);

    // Tạo chuỗi để ký
    const signDataArray = [];
    for (let key in vnp_Params) {
      if (vnp_Params.hasOwnProperty(key)) {
        signDataArray.push(`${key}=${encodeURIComponent(vnp_Params[key]).replace(/%20/g, '+')}`);
      }
    }
    const signData = signDataArray.join('&');

    // Tạo chữ ký
    const hmac = crypto.createHmac("sha512", vnpayConfig.vnp_HashSecret);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
    
    // Thêm SecureHash vào params
    vnp_Params['vnp_SecureHash'] = signed;

    // Tạo URL thanh toán
    const queryArray = [];
    for (let key in vnp_Params) {
      if (vnp_Params.hasOwnProperty(key)) {
        queryArray.push(`${key}=${encodeURIComponent(vnp_Params[key]).replace(/%20/g, '+')}`);
      }
    }
    const paymentUrl = vnpayConfig.vnp_Url + '?' + queryArray.join('&');

    res.json({ 
      success: true, 
      paymentUrl 
    });

  } catch (error) {
    console.error('VNPay error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});


// ===== VNPAY RETURN - CẬP NHẬT THANH TOÁN =====
app.get('/api/vnpay/vnpay-return', async (req, res) => {
  let vnp_Params = req.query;
  const secureHash = vnp_Params['vnp_SecureHash'];

  delete vnp_Params['vnp_SecureHash'];
  delete vnp_Params['vnp_SecureHashType'];

  vnp_Params = sortObject(vnp_Params);

  const signDataArray = [];
  for (let key in vnp_Params) {
    if (vnp_Params.hasOwnProperty(key)) {
      signDataArray.push(`${key}=${encodeURIComponent(vnp_Params[key]).replace(/%20/g, '+')}`);
    }
  }
  const signData = signDataArray.join('&');

  const hmac = crypto.createHmac("sha512", vnpayConfig.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");

  if (secureHash === signed) {
    const orderId = vnp_Params['vnp_TxnRef'];
    const responseCode = vnp_Params['vnp_ResponseCode'];
    const transactionStatus = vnp_Params['vnp_TransactionStatus'];
    const vnpayTranId = vnp_Params['vnp_TransactionNo'];
    const bankCode = vnp_Params['vnp_BankCode'];

    if (responseCode === '00' && transactionStatus === '00') {
      // ===== THANH TOÁN THÀNH CÔNG =====
      console.log('✅ Payment SUCCESS for order:', orderId);
      
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // 1. Cập nhật trạng thái thanh toán
        await connection.query(
          `UPDATE orders 
           SET payment_status = 'Đã thanh toán',
               transaction_id = ?,
               bank_code = ?,
               paid_at = NOW()
           WHERE order_id = ?`,
          [vnpayTranId, bankCode, orderId]
        );

        // 2. Lấy user_id từ đơn hàng
        const [[order]] = await connection.query(
          'SELECT user_id FROM orders WHERE order_id = ?',
          [orderId]
        );

        // 3. Xóa giỏ hàng của user
        if (order && order.user_id) {
          await connection.query(
            `DELETE ci FROM cart_items ci
             JOIN cart c ON ci.cart_id = c.cart_id
             WHERE c.user_id = ?`,
            [order.user_id]
          );
          console.log(`✅ Cart cleared for user ${order.user_id}`);
        }

        await connection.commit();
        console.log(`✅ Order ${orderId} updated to "Đã thanh toán"`);
        
      } catch (error) {
        await connection.rollback();
        console.error('❌ Error updating order:', error);
      } finally {
        connection.release();
      }
      
      res.redirect(`${process.env.CLIENT_URL}/payment-result?success=true&orderId=${orderId}`);
      
    } else {
      // ===== THANH TOÁN THẤT BẠI - XÓA ĐơN HÀNG =====
      console.log('❌ Payment FAILED for order:', orderId, 'Code:', responseCode);
      
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // 1. Xóa order_items trước (vì có foreign key)
        await connection.query(
          'DELETE FROM order_items WHERE order_id = ?',
          [orderId]
        );
        console.log(`🗑️ Deleted order_items for order ${orderId}`);

        // 2. Xóa order
        await connection.query(
          'DELETE FROM orders WHERE order_id = ?',
          [orderId]
        );
        console.log(`🗑️ Deleted order ${orderId} due to payment failure`);

        await connection.commit();
        
      } catch (error) {
        await connection.rollback();
        console.error('❌ Error deleting failed order:', error);
      } finally {
        connection.release();
      }
      
      // KHÔNG xóa giỏ hàng, để khách hàng có thể thử lại
      
      res.redirect(`${process.env.CLIENT_URL}/payment-result?success=false&orderId=${orderId}&code=${responseCode}`);
    }
  } else {
    // ===== CHỮ KÝ KHÔNG HỢP LỆ =====
    console.log('⚠️ Invalid signature!');
    res.redirect('${process.env.CLIENT_URL}/payment-result?success=false&message=invalid_signature');
  }
});


// Thống kê tổng quan
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    // Tổng khách hàng
    const [customerCount] = await pool.query(
      'SELECT COUNT(*) as total FROM user_account'
    );

    // Tổng đơn hàng
    const [orderCount] = await pool.query(
      'SELECT COUNT(*) as total FROM orders'
    );

    // Đơn hàng đang xử lý
    const [pendingCount] = await pool.query(
      'SELECT COUNT(*) as total FROM orders WHERE order_status = ?',
      ['delivered']
    );

    res.json({
      success: true,
      data: {
        totalCustomers: customerCount[0].total,
        totalOrders: orderCount[0].total,
        pendingOrders: pendingCount[0].total
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Dữ liệu doanh thu theo thời gian
app.get('/api/dashboard/revenue', async (req, res) => {
  try {
    const { timeRange } = req.query;
    let query;

    switch(timeRange) {
      case 'day':
        query = `
          SELECT 
            HOUR(order_date) as time_unit,
            SUM(total_amount) as revenue,
            COUNT(*) as count
          FROM orders
          WHERE DATE(order_date) = CURDATE()
          GROUP BY HOUR(order_date)
          ORDER BY time_unit
        `;
        break;

      case 'week':
        query = `
          SELECT 
            DAYOFWEEK(order_date) as time_unit,
            SUM(total_amount) as revenue,
            COUNT(*) as count
          FROM orders
          WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
          GROUP BY DAYOFWEEK(order_date)
          ORDER BY time_unit
        `;
        break;

      case 'month':
        query = `
          SELECT 
            CEIL(DAYOFMONTH(order_date) / 7) as time_unit,
            SUM(total_amount) as revenue,
            COUNT(*) as count
          FROM orders
          WHERE MONTH(order_date) = MONTH(CURDATE())
            AND YEAR(order_date) = YEAR(CURDATE())
          GROUP BY CEIL(DAYOFMONTH(order_date) / 7)
          ORDER BY time_unit
        `;
        break;

      case 'year':
        query = `
          SELECT 
            MONTH(order_date) as time_unit,
            SUM(total_amount) as revenue,
            COUNT(*) as count
          FROM orders
          WHERE YEAR(order_date) = YEAR(CURDATE())
          GROUP BY MONTH(order_date)
          ORDER BY time_unit
        `;
        break;

      default:
        query = `
          SELECT 
            HOUR(order_date) as time_unit,
            SUM(total_amount) as revenue,
            COUNT(*) as count
          FROM orders
          WHERE DATE(order_date) = CURDATE()
          GROUP BY HOUR(order_date)
          ORDER BY time_unit
        `;
    }

    const [results] = await pool.query(query);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Revenue error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Trạng thái đơn hàng
app.get('/api/dashboard/order-status', async (req, res) => {
  try {
    const [results] = await pool.query(`
      SELECT 
        order_status,
        COUNT(*) as count
      FROM orders
      WHERE order_status IN ('delivered', 'cancelled')
      GROUP BY order_status
    `);

    const formattedData = results.map(item => ({
      name: item.order_status === 'delivered' ? 'Hoàn thành' : 'Đã hủy',
      value: item.count,
      status: item.order_status
    }));

    res.json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    console.error('Order status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Sản phẩm bán chạy
app.get('/api/dashboard/best-sellers', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const [results] = await pool.query(`
      SELECT 
        p.product_id,
        p.product_name,
        p.product_price,
        p.product_image,
        COALESCE(SUM(oi.quantity), 0) as sold,
        COALESCE(SUM(oi.quantity * oi.price), 0) as revenue
      FROM product p
      LEFT JOIN order_items oi ON p.product_id = oi.product_id
      LEFT JOIN orders o ON oi.order_id = o.order_id
      WHERE o.order_status = 'delivered' OR o.order_id IS NULL
      GROUP BY p.product_id, p.product_name, p.product_price, p.product_image
      ORDER BY sold DESC
      LIMIT ?
    `, [limit]);

    const formattedData = results.map(product => ({
      id: product.product_id,
      name: product.product_name,
      sold: product.sold,
      revenue: product.revenue,
      image: product.product_image || '🍗'
    }));

    res.json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    console.error('Best sellers error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Đơn hàng gần đây
app.get('/api/dashboard/recent-orders', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const [results] = await pool.query(`
      SELECT 
        o.order_id,
        o.total_amount,
        o.order_status,
        o.order_date,
        o.customer_name
      FROM orders o
      ORDER BY o.order_date DESC
      LIMIT ?
    `, [limit]);

    const formattedData = results.map(order => ({
      id: order.order_id,
      customer: order.customer_name,
      date: order.order_date,
      total: order.total_amount,
      status: order.order_status
    }));

    res.json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    console.error('Recent orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});


app.listen(port, () => {
  console.log(`App listening on port ${port}`);
  console.log(`VNPay sandbox mode enabled`);
});