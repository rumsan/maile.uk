const baseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8787"
const adminPassword = process.env.ADMIN_PASSWORD ?? "local-admin"
const to = process.env.DEMO_TO ?? "demo@maile.uk"
const from = process.env.DEMO_FROM ?? "Ram Shrestha <sender@example.com>"
const subject = process.env.DEMO_SUBJECT ?? "Local demo email"

const payload = {
  to,
  from,
  subject,
  text: process.env.DEMO_TEXT ?? `Plain text body for ${to}`,
  html:
    process.env.DEMO_HTML ??
    `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(subject)}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; padding: 20px 0; border-bottom: 2px solid #007bff; }
        .logo { width: 150px; height: auto; }
        .content { padding: 20px 0; }
        .table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .table th, .table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .table th { background-color: #f8f9fa; font-weight: bold; }
        .table tr:nth-child(even) { background-color: #f8f9fa; }
        .image-gallery { display: flex; gap: 10px; margin: 20px 0; flex-wrap: wrap; }
        .gallery-image { width: 150px; height: 100px; object-fit: cover; border-radius: 4px; }
        .footer { text-align: center; padding: 20px 0; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        .button { display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        .highlight { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img src="https://picsum.photos/150/50?random=1" alt="Maile.uk Logo" class="logo">
            <h1>${escapeHtml(subject)}</h1>
        </div>

        <div class="content">
            <p>This was generated locally for <strong>${escapeHtml(to)}</strong>.</p>

            <div class="highlight">
                <h3>🚀 Welcome to Maile.uk Demo</h3>
                <p>This email demonstrates various HTML elements including tables, images, and responsive layouts.</p>
            </div>

            <h2>Product Information</h2>
            <table class="table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Quantity</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Premium Widget</td>
                        <td>A high-quality widget for all your needs</td>
                        <td>$29.99</td>
                        <td>2</td>
                    </tr>
                    <tr>
                        <td>Deluxe Gadget</td>
                        <td>Advanced gadget with premium features</td>
                        <td>$49.99</td>
                        <td>1</td>
                    </tr>
                    <tr>
                        <td>Basic Tool</td>
                        <td>Essential tool for everyday use</td>
                        <td>$9.99</td>
                        <td>5</td>
                    </tr>
                </tbody>
            </table>

            <h2>Image Gallery</h2>
            <div class="image-gallery">
                <img src="https://picsum.photos/150/100?random=2" alt="Product 1" class="gallery-image">
                <img src="https://picsum.photos/150/100?random=3" alt="Product 2" class="gallery-image">
                <img src="https://picsum.photos/150/100?random=4" alt="Product 3" class="gallery-image">
                <img src="https://picsum.photos/150/100?random=5" alt="Product 4" class="gallery-image">
            </div>

            <h2>Order Summary</h2>
            <table class="table">
                <tbody>
                    <tr>
                        <td><strong>Subtotal:</strong></td>
                        <td>$139.95</td>
                    </tr>
                    <tr>
                        <td><strong>Tax (10%):</strong></td>
                        <td>$13.99</td>
                    </tr>
                    <tr>
                        <td><strong>Shipping:</strong></td>
                        <td>$5.99</td>
                    </tr>
                    <tr style="background-color: #e9ecef;">
                        <td><strong>Total:</strong></td>
                        <td><strong>$159.93</strong></td>
                    </tr>
                </tbody>
            </table>

            <div style="text-align: center; margin: 30px 0;">
                <a href="https://rumsan.com" class="button">View Order Details</a>
                <a href="#" class="button" style="background-color: #28a745; margin-left: 10px;">Download Invoice</a>
            </div>

            <h2>Contact Information</h2>
            <table class="table">
                <tbody>
                    <tr>
                        <td><strong>Customer Service:</strong></td>
                        <td>support@maile.uk</td>
                    </tr>
                    <tr>
                        <td><strong>Phone:</strong></td>
                        <td>+1 (555) 123-4567</td>
                    </tr>
                    <tr>
                        <td><strong>Address:</strong></td>
                        <td>123 Demo Street<br>Demo City, DC 12345</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="footer">
            <p>Thank you for using Maile.uk!</p>
            <p>This is a demo email generated locally. | <a href="#">Unsubscribe</a> | <a href="#">Privacy Policy</a></p>
            <p>&copy; 2024 Maile.uk. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`,
}

const res = await fetch(`${baseUrl}/admin/dev/simulate-email`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${adminPassword}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(payload),
})

const body = await res.text()
if (!res.ok) {
  console.error(body)
  process.exit(1)
}

console.log(body)

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}
