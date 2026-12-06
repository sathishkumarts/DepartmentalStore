window.ArasuBill = (() => {
  let cachedLogoImg = null;

  function esc(s = '') {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  }

  function formatMoney(n) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(n || 0));
  }

  function loadLogoImage() {
    if (cachedLogoImg) return Promise.resolve(cachedLogoImg);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        cachedLogoImg = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = '/icons/store.svg';
    });
  }

  function renderPreviewHTML(bill) {
    const rowsHtml = (bill.items || [])
      .map((it) => {
        const adjNote = it.is_adjusted
          ? `<span class="bill-orig">${formatMoney(it.original_unit_price)}</span>`
          : '';
        return `<tr>
          <td>
            <div class="bill-item-en">${esc(it.name_en)}</div>
            ${it.name_ta ? `<div class="bill-item-ta">${esc(it.name_ta)}</div>` : ''}
          </td>
          <td>${esc(it.qty_label)} × ${it.count}</td>
          <td class="num">${adjNote}${formatMoney(it.unit_price)}</td>
          <td class="num"><strong>${formatMoney(it.line_total)}</strong></td>
        </tr>`;
      })
      .join('');

    return `
      <div class="receipt-paper" id="receipt-paper">
        <div class="receipt-brand">
          <img src="/icons/store.svg" alt="ARASU MALIGAI Logo" class="receipt-logo">
          <div>
            <h2>ARASU MALIGAI</h2>
            <p>Grocery &amp; General Store</p>
          </div>
        </div>
        <div class="receipt-rule"></div>
        <div class="receipt-meta">
          <div><span>Bill No:</span> <strong>${esc(bill.bill_no)}</strong></div>
          <div><span>Date:</span> <strong>${esc(bill.date_str)}</strong></div>
          <div><span>Time:</span> <strong>${esc(bill.time_str)}</strong></div>
        </div>
        <div class="receipt-rule"></div>
        <table class="receipt-table">
          <thead>
            <tr>
              <th>PRODUCT</th>
              <th>QTY</th>
              <th class="num">PRICE</th>
              <th class="num">TOTAL</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        <div class="receipt-rule"></div>
        <div class="receipt-totals">
          <div><span>Subtotal:</span><span>${formatMoney(bill.subtotal)}</span></div>
          <div class="receipt-grand"><span>TOTAL AMOUNT:</span><strong>${formatMoney(bill.total_amount)}</strong></div>
        </div>
        <div class="receipt-rule"></div>
        <div class="receipt-footer">
          <p>Thank You! Visit Again</p>
          <strong>ARASU MALIGAI</strong>
        </div>
      </div>`;
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  async function renderBillCanvas(bill) {
    const scale = 2;
    const width = 680;
    const pad = 40;
    const contentW = width - pad * 2;
    const fontFamily = "Inter, 'Noto Sans Tamil', Arial, sans-serif";

    const probe = document.createElement('canvas').getContext('2d');
    const items = bill.items || [];

    // Pre-calculate line wrapping for each item so canvas height fits every line cleanly.
    const itemLayouts = items.map((it) => {
      probe.font = `600 18px ${fontFamily}`;
      const enLines = wrapLines(probe, it.name_en, 240);
      probe.font = `400 15px ${fontFamily}`;
      const taLines = it.name_ta ? wrapLines(probe, it.name_ta, 240) : [];
      const textHeight = enLines.length * 23 + taLines.length * 20;
      const rowHeight = Math.max(46, textHeight + 16);
      return { it, enLines, taLines, rowHeight };
    });

    const itemsTotalH = itemLayouts.reduce((sum, l) => sum + l.rowHeight, 0);
    const totalHeight = 320 + itemsTotalH + 170;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = totalHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    // Pure white background & black ink for clean printing and sharing.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, totalHeight);

    const logoImg = await loadLogoImage();
    let y = 36;

    // Header with exact Arasu Maligai logo
    if (logoImg) {
      ctx.drawImage(logoImg, width / 2 - 148, y, 48, 48);
    }
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.font = `700 28px ${fontFamily}`;
    ctx.fillText('ARASU MALIGAI', width / 2 + (logoImg ? 26 : 0), y + 24);
    ctx.font = `400 15px ${fontFamily}`;
    ctx.fillStyle = '#222222';
    ctx.fillText('Grocery & General Store', width / 2 + (logoImg ? 26 : 0), y + 46);
    y += 72;

    function drawRule() {
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(width - pad, y);
      ctx.stroke();
      ctx.setLineDash([]);
      y += 20;
    }

    drawRule();

    // Bill metadata
    ctx.textAlign = 'left';
    ctx.fillStyle = '#000000';
    ctx.font = `600 16px ${fontFamily}`;
    ctx.fillText(`Bill No: ${bill.bill_no}`, pad, y);
    ctx.textAlign = 'right';
    ctx.font = `400 15px ${fontFamily}`;
    ctx.fillText(`Date: ${bill.date_str}`, width - pad, y);
    y += 24;
    ctx.textAlign = 'right';
    ctx.fillText(`Time: ${bill.time_str}`, width - pad, y);
    y += 16;

    drawRule();

    // Table header
    const colQty = pad + 260;
    const colPrice = pad + 440;
    const colTotal = width - pad;

    ctx.textAlign = 'left';
    ctx.font = `700 14px ${fontFamily}`;
    ctx.fillStyle = '#000000';
    ctx.fillText('PRODUCT', pad, y);
    ctx.fillText('QTY', colQty, y);
    ctx.textAlign = 'right';
    ctx.fillText('PRICE', colPrice, y);
    ctx.fillText('TOTAL', colTotal, y);
    y += 12;

    ctx.strokeStyle = '#999999';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
    y += 24;

    // Line items
    for (const layout of itemLayouts) {
      const { it, enLines, taLines, rowHeight } = layout;
      let textY = y;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#000000';
      ctx.font = `600 17px ${fontFamily}`;
      for (const line of enLines) {
        ctx.fillText(line, pad, textY);
        textY += 22;
      }
      ctx.fillStyle = '#222222';
      ctx.font = `400 14px ${fontFamily}`;
      for (const line of taLines) {
        ctx.fillText(line, pad, textY);
        textY += 19;
      }

      ctx.fillStyle = '#000000';
      ctx.font = `500 16px ${fontFamily}`;
      ctx.fillText(`${it.qty_label} × ${it.count}`, colQty, y);

      ctx.textAlign = 'right';
      ctx.font = `400 16px ${fontFamily}`;
      ctx.fillText(formatMoney(it.unit_price), colPrice, y);
      if (it.is_adjusted) {
        ctx.font = `400 12px ${fontFamily}`;
        ctx.fillStyle = '#555555';
        ctx.fillText(`Orig ${formatMoney(it.original_unit_price)}`, colPrice, y + 17);
      }

      ctx.fillStyle = '#000000';
      ctx.font = `700 17px ${fontFamily}`;
      ctx.fillText(formatMoney(it.line_total), colTotal, y);

      y += rowHeight;
    }

    drawRule();

    // Totals
    ctx.textAlign = 'left';
    ctx.font = `500 17px ${fontFamily}`;
    ctx.fillText('Subtotal:', pad, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(bill.subtotal), width - pad, y);
    y += 30;

    ctx.textAlign = 'left';
    ctx.font = `700 22px ${fontFamily}`;
    ctx.fillText('TOTAL AMOUNT:', pad, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(bill.total_amount), width - pad, y);
    y += 18;

    drawRule();

    // Footer
    ctx.textAlign = 'center';
    ctx.font = `500 16px ${fontFamily}`;
    ctx.fillText('Thank You! Visit Again', width / 2, y + 6);
    ctx.font = `700 17px ${fontFamily}`;
    ctx.fillText('ARASU MALIGAI', width / 2, y + 30);

    return canvas;
  }

  function dataUrlToBytes(dataUrl) {
    const base64 = dataUrl.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function buildPdfBlobFromCanvas(canvas) {
    // Slice tall bills into clean A4 pages (~595x842 pt, 36pt margin -> 523x770 pt printable box).
    const pageW = 595.28;
    const pageH = 841.89;
    const margin = 36;
    const drawW = pageW - margin * 2;
    const maxDrawH = pageH - margin * 2;
    const pxPerPt = canvas.width / drawW;
    const slicePxH = Math.floor(maxDrawH * pxPerPt);

    const slices = [];
    for (let sy = 0; sy < canvas.height; sy += slicePxH) {
      const sh = Math.min(slicePxH, canvas.height - sy);
      const part = document.createElement('canvas');
      part.width = canvas.width;
      part.height = sh;
      const pctx = part.getContext('2d');
      pctx.fillStyle = '#ffffff';
      pctx.fillRect(0, 0, part.width, part.height);
      pctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh);
      const jpegBytes = dataUrlToBytes(part.toDataURL('image/jpeg', 0.94));
      slices.push({
        wPx: part.width,
        hPx: part.height,
        drawH: sh / pxPerPt,
        jpegBytes,
      });
    }

    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let length = 0;

    function pushBytes(u8) {
      chunks.push(u8);
      length += u8.length;
    }

    function pushStr(str) {
      pushBytes(enc.encode(str));
    }

    pushStr('%PDF-1.4\n%ARASU\n');

    // Objects: 1=Catalog, 2=Pages, then per-page [Page, Content, Image]
    const pageCount = slices.length;
    const totalObjs = 2 + pageCount * 3;
    const pageObjIds = [];
    for (let i = 0; i < pageCount; i++) {
      pageObjIds.push(3 + i * 3);
    }

    function startObj(id) {
      offsets[id] = length;
      pushStr(`${id} 0 obj\n`);
    }

    startObj(1);
    pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    startObj(2);
    pushStr(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);

    slices.forEach((slice, idx) => {
      const pageId = 3 + idx * 3;
      const contentId = pageId + 1;
      const imgId = pageId + 2;
      const yPos = (pageH - margin - slice.drawH).toFixed(2);
      const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${slice.drawH.toFixed(2)} ${margin.toFixed(2)} ${yPos} cm\n/Im0 Do\nQ\n`;

      startObj(pageId);
      pushStr(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
      );

      startObj(contentId);
      pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

      startObj(imgId);
      pushStr(
        `<< /Type /XObject /Subtype /Image /Width ${slice.wPx} /Height ${slice.hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${slice.jpegBytes.length} >>\nstream\n`
      );
      pushBytes(slice.jpegBytes);
      pushStr('\nendstream\nendobj\n');
    });

    const xrefPos = length;
    pushStr(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
    for (let i = 1; i <= totalObjs; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function generatePdfBlob(bill) {
    const canvas = await renderBillCanvas(bill);
    return buildPdfBlobFromCanvas(canvas);
  }

  async function generatePngBlob(bill) {
    const canvas = await renderBillCanvas(bill);
    return await new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function buildWhatsAppText(bill) {
    const lines = [
      'Hello! Thank you for shopping at Arasu Maligai.',
      '',
      'Your bill details:',
      `Bill No: ${bill.bill_no}`,
      `Date: ${bill.date_str} · ${bill.time_str}`,
      '',
      ...(bill.items || []).map(
        (it) =>
          `${it.name_en}${it.name_ta ? ` (${it.name_ta})` : ''} – ${it.qty_label} × ${it.count} – ${formatMoney(
            it.line_total
          )}`
      ),
      '',
      `Total Amount: ${formatMoney(bill.total_amount)}`,
      '',
      'Thank you for shopping with us!',
    ];
    return lines.join('\n');
  }

  function normalizeWhatsAppPhone(countryCode, rawPhone) {
    const cc = String(countryCode || '').replace(/\D/g, '');
    let phone = String(rawPhone || '').replace(/\D/g, '');
    if (!cc || !phone) return null;
    if (cc === '91') {
      if (phone.length === 11 && phone.startsWith('0')) {
        phone = phone.slice(1);
      } else if (phone.length === 12 && phone.startsWith('91')) {
        phone = phone.slice(2);
      }
      if (!/^[6-9]\d{9}$/.test(phone)) return null;
      return cc + phone;
    }
    if (phone.length < 7 || phone.length > 15) return null;
    return cc + phone;
  }

  function buildWhatsAppUrl(fullNumber, text) {
    return `https://wa.me/${fullNumber}?text=${encodeURIComponent(text)}`;
  }

  return {
    renderPreviewHTML,
    renderBillCanvas,
    generatePdfBlob,
    generatePngBlob,
    downloadBlob,
    buildWhatsAppText,
    normalizeWhatsAppPhone,
    buildWhatsAppUrl,
  };
})();
