const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const PDFDocument = require('pdfkit');

// create payment
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    const payment = new Payment(data);
    await payment.save();
    res.status(201).json(payment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// get one payment by id
router.get('/:id', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Not found' });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// download PDF for a payment
router.get('/:id/download', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Not found' });

    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader(
      'Content-disposition',
      `attachment; filename=payment-${payment._id}.pdf`
    );
    res.setHeader('Content-type', 'application/pdf');

    const primary = '#2563eb';
    const dark = '#111827';
    const gray = '#6b7280';

    // ---- PAGE BORDER ----
    doc
      .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
      .lineWidth(1.5)
      .strokeColor(primary)
      .stroke();

    // ---- HEADER ----
    doc
      .fillColor(primary)
      .fontSize(22)
      .text('Payment Receipt', { align: 'center' })
      .moveDown(0.3);

    doc
      .fontSize(10)
      .fillColor(gray)
      .text('Email: koradasaisurya@gmail.com', { align: 'center' })
      .text('Phone: +91 90144-81050', { align: 'center' })
      .moveDown(1);

    // Divider
    doc
      .moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor(primary)
      .lineWidth(1)
      .stroke()
      .moveDown(1);

    // Payment meta
    doc
      .fontSize(12)
      .fillColor(dark)
      .text(`Payment ID: ${payment._id}`, 50, doc.y, { continued: true })
      .text(`Date: ${new Date(payment.date).toLocaleString()}`, {
        align: 'right',
      })
      .moveDown(1.5);

    // ---- CUSTOMER ----
    doc
      .fontSize(14)
      .fillColor(primary)
      .text('Customer Details')
      .moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor(dark)
      .text(`Name: ${payment.name}`)
      .text(`Phone: ${payment.phone || '-'}`)
      .text(`Email: ${payment.email || '-'}`)
      .moveDown(1.5);

    // ---- PAYMENT SUMMARY ----
    doc
      .fontSize(14)
      .fillColor(primary)
      .text('Payment Summary')
      .moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor(dark)
      .text(`Total Amount: ₹${payment.totalAmount.toFixed(2)}`)
      .text(`Advance Paid: ₹${payment.advancedPaid.toFixed(2)}`)
      .text(
        `Remaining: ₹${(
          payment.totalAmount - payment.advancedPaid
        ).toFixed(2)}`
      )
      .text(`Mode: ${payment.paymentMode}`)
      .moveDown(1.5);

    // ---- NOTE ----
    doc
      .fontSize(14)
      .fillColor(primary)
      .text('Note')
      .moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor(dark)
      .text(payment.note || '-', { indent: 20 })
      .moveDown(2);

    // ---- SIGNATURE ----
    const sigText = 'Authorized Signature';
    doc.fontSize(12).fillColor(dark);

    const textWidth = doc.widthOfString(sigText);
    const textX = doc.page.width - textWidth - 60; // right margin
    const textY = doc.y + 40; // text position

    // Signature image above text
    doc.image('assets/signature.jpg', textX, textY - 45, { width: 120 });

    // Authorized Signature text
    doc.text(sigText, textX, textY);

    // ---- FOOTER (center aligned) ----
    const footerText1 = 'Thank you for your payment!';
    const footerText2 = 'This is a system generated receipt.';

    const centerX1 = (doc.page.width - doc.widthOfString(footerText1)) / 2;
    const centerX2 = (doc.page.width - doc.widthOfString(footerText2)) / 2;

    const footerY = doc.page.height - 80; // bottom offset

    doc.fontSize(10).fillColor(gray);
    doc.text(footerText1, centerX1, footerY);
    doc.text(footerText2, centerX2, footerY + 15);

    // End
    doc.pipe(res);
    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// list all payments
router.get('/', async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 }).limit(100);
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
