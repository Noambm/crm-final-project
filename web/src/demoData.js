// Sample data shown only in demo mode (no webhook configured). Fictional business and people.
const d = (monthsAgo, day) => {
  const x = new Date();
  x.setDate(day || Math.min(x.getDate(), 28));
  x.setMonth(x.getMonth() - monthsAgo);
  return x.toISOString().slice(0, 10);
};
let n = 0;
const id = () => 'rec' + ++n;

export const DEMO = {
  Leads: [
    { id: id(), Name: 'יוסי לוי', Email: 'yossi@techil.co.il', Company: 'טק-איל', Phone: '050-1234567', Status: 'New', Source: 'אתר' },
    { id: id(), Name: 'נועה פרץ', Email: 'noa@perez.co.il', Company: 'פרץ ובניו', Status: 'New', Source: 'פייסבוק' },
    { id: id(), Name: 'עומר חדד', Email: 'omer@hadad.dev', Company: 'חדד דיגיטל', Status: 'New', Source: 'לינקדאין' },
    { id: id(), Name: 'מיכל ברק', Email: 'michal@barak.com', Company: 'ברק סטודיו', Status: 'Contacted', Source: 'לינקדאין', LastContacted: d(0) },
    { id: id(), Name: 'תמר אורן', Email: 'tamar@oren.co.il', Company: 'אורן הנדסה', Status: 'Contacted', Source: 'אתר', LastContacted: d(0) },
    { id: id(), Name: 'אבי מזרחי', Email: 'avi@mz.co.il', Company: 'מזרחי שיווק', Status: 'Replied', Source: 'הפניה', Notes: 'מעוניין ב-10 מחשבים ניידים' },
    { id: id(), Name: 'רונית שגיא', Email: 'ronit@sagi.org', Company: 'עמותת שגיא', Status: 'Won', Source: 'אתר' },
    { id: id(), Name: 'דני כהן', Email: 'yossi@techil.co.il', Status: 'Duplicate', Source: 'טופס', Notes: 'כפילות של rec1' }
  ],
  Customers: [
    { id: id(), CustomerId: 'CUST-0001', Name: 'רונית שגיא', Email: 'ronit@sagi.org', Phone: '052-7654321', City: 'חיפה', Status: 'VIP' },
    { id: id(), CustomerId: 'CUST-0002', Name: 'אלון גבאי', Email: 'alon@gabay.com', City: 'תל אביב', Status: 'Active' },
    { id: id(), CustomerId: 'CUST-0003', Name: 'שירה נחום', Email: 'shira@nahum.net', City: 'ירושלים', Status: 'Active' },
    { id: id(), CustomerId: 'CUST-0004', Name: 'גיל רוזן', Email: 'gil@rozen.co.il', City: 'באר שבע', Status: 'Inactive' }
  ],
  Orders: [
    { id: id(), OrderId: 'ORD-1001', CustomerId: 'CUST-0001', Product: 'MacBook Air M3', Quantity: 2, Total: 11980, Status: 'Shipped', OrderDate: d(0) },
    { id: id(), OrderId: 'ORD-1002', CustomerId: 'CUST-0002', Product: 'אוזניות Sony XM5', Quantity: 1, Total: 1390, Status: 'Packing', OrderDate: d(0) },
    { id: id(), OrderId: 'ORD-1003', CustomerId: 'CUST-0003', Product: 'רמקול JBL Flip 6', Quantity: 1, Total: 450, Status: 'Delivered', OrderDate: d(1) },
    { id: id(), OrderId: 'ORD-1004', CustomerId: 'CUST-0002', Product: 'מסך Dell 27"', Quantity: 2, Total: 2780, Status: 'Paid', OrderDate: d(0) },
    { id: id(), OrderId: 'ORD-1005', CustomerId: 'CUST-0001', Product: 'iPhone 17', Quantity: 1, Total: 4290, Status: 'New', OrderDate: d(0) }
  ],
  Invoices: [
    { id: id(), InvoiceNumber: 'TAX-1004', DocType: 'חשבונית מס', CustomerId: 'CUST-0001', CustomerName: 'רונית שגיא', Description: '2 × MacBook Air M3', Amount: 10152.54, VatAmount: 1827.46, Total: 11980, Status: 'Issued', IssueDate: d(0), PdfUrl: 'https://drive.google.com' },
    { id: id(), InvoiceNumber: 'TAX-1005', DocType: 'חשבונית מס', CustomerId: 'CUST-0002', CustomerName: 'אלון גבאי', Description: 'מסכי Dell', Amount: 2355.93, VatAmount: 424.07, Total: 2780, Status: 'Issued', IssueDate: d(0), PdfUrl: 'https://drive.google.com' },
    { id: id(), InvoiceNumber: 'TAX-1007', DocType: 'חשבונית מס', CustomerId: 'CUST-0003', CustomerName: 'שירה נחום', Description: '3 × MacBook Air M3', Amount: 15228.81, VatAmount: 2741.19, Total: 17970, Status: 'Failed', IssueDate: d(0) },
    { id: id(), InvoiceNumber: 'TAX-1006', DocType: 'חשבונית מס', CustomerId: 'CUST-0002', CustomerName: 'אלון גבאי', Description: 'אוזניות Sony', Amount: 1177.97, VatAmount: 212.03, Total: 1390, Status: 'Queued', IssueDate: d(0) },
    { id: id(), InvoiceNumber: 'REC-1002', DocType: 'קבלה', CustomerId: 'CUST-0003', CustomerName: 'שירה נחום', Description: 'תשלום רמקול', Amount: 450, VatAmount: 0, Total: 450, Status: 'Issued', IssueDate: d(1), PdfUrl: 'https://drive.google.com' },
    { id: id(), InvoiceNumber: 'TAX-1003', DocType: 'חשבונית מס', CustomerId: 'CUST-0001', CustomerName: 'רונית שגיא', Description: 'מסכים ומקלדות', Amount: 5000, VatAmount: 900, Total: 5900, Status: 'Issued', IssueDate: d(2) },
    { id: id(), InvoiceNumber: 'TAX-1002', DocType: 'חשבונית מס', CustomerId: 'CUST-0004', CustomerName: 'גיל רוזן', Description: 'מחשב נייח', Amount: 3800, VatAmount: 684, Total: 4484, Status: 'Paid', IssueDate: d(3) },
    { id: id(), InvoiceNumber: 'TAX-1001', DocType: 'חשבונית מס', CustomerId: 'CUST-0003', CustomerName: 'שירה נחום', Description: 'טאבלט', Amount: 2100, VatAmount: 378, Total: 2478, Status: 'Paid', IssueDate: d(4) },
    { id: id(), InvoiceNumber: 'TAX-0999', DocType: 'חשבונית מס', CustomerId: 'CUST-0002', CustomerName: 'אלון גבאי', Description: '4 × מקלדות ועכברים', Amount: 5762.71, VatAmount: 1037.29, Total: 6800, Status: 'Paid', IssueDate: d(1, 9) },
    { id: id(), InvoiceNumber: 'TAX-0997', DocType: 'חשבונית מס', CustomerId: 'CUST-0001', CustomerName: 'רונית שגיא', Description: 'מדפסת לייזר', Amount: 2711.86, VatAmount: 488.14, Total: 3200, Status: 'Paid', IssueDate: d(1, 18) },
    { id: id(), InvoiceNumber: 'TAX-0995', DocType: 'חשבונית מס', CustomerId: 'CUST-0003', CustomerName: 'שירה נחום', Description: 'לפטופ', Amount: 3474.58, VatAmount: 625.42, Total: 4100, Status: 'Paid', IssueDate: d(4, 12) },
    { id: id(), InvoiceNumber: 'TAX-0994', DocType: 'חשבונית מס', CustomerId: 'CUST-0004', CustomerName: 'גיל רוזן', Description: 'מסכים', Amount: 3050.85, VatAmount: 549.15, Total: 3600, Status: 'Paid', IssueDate: d(3, 20) },
    { id: id(), InvoiceNumber: 'TAX-0993', DocType: 'חשבונית מס', CustomerId: 'CUST-0002', CustomerName: 'אלון גבאי', Description: 'רמקולים', Amount: 2500, VatAmount: 450, Total: 2950, Status: 'Paid', IssueDate: d(2, 7) },
    { id: id(), InvoiceNumber: 'TAX-0990', DocType: 'חשבונית מס', CustomerId: 'CUST-0001', CustomerName: 'רונית שגיא', Description: 'ציוד משרדי', Amount: 2711.86, VatAmount: 488.14, Total: 3200, Status: 'Paid', IssueDate: d(5, 10) },
    { id: id(), InvoiceNumber: '', DocType: 'חשבונית', CustomerId: 'X1', Amount: -5, Status: 'Invalid', ValidationError: 'CustomerId חסר או לא בפורמט CUST-0001 | סכום חייב להיות חיובי', IssueDate: d(0) }
  ],
  Products: [
    { id: id(), Name: 'אוזניות Sony WH-1000XM5', SKU: 'SNY-XM5', Category: 'אוזניות', Price: 1390, Stock: 12, InStock: true, Description: 'סינון רעשים אקטיבי, 30 שעות סוללה' },
    { id: id(), Name: 'AirPods Pro 2', SKU: 'APL-APP2', Category: 'אוזניות', Price: 990, Stock: 0, InStock: false, Description: 'USB-C, ANC' },
    { id: id(), Name: 'MacBook Air M3 13"', SKU: 'APL-MBA3', Category: 'מחשבים', Price: 5990, Stock: 5, InStock: true, Description: '16GB RAM, 512GB SSD' },
    { id: id(), Name: 'Dell UltraSharp 27"', SKU: 'DEL-U27', Category: 'מסכים', Price: 1390, Stock: 7, InStock: true, Description: 'QHD, USB-C 90W' },
    { id: id(), Name: 'JBL Flip 6', SKU: 'JBL-F6', Category: 'רמקולים', Price: 450, Stock: 20, InStock: true, Description: 'עמיד במים IP67' }
  ],
  Tasks: [
    { id: id(), Title: 'להתקשר לספק Sony לגבי מלאי', Status: 'Todo', Priority: 'High', Assignee: 'נעם', DueDate: d(0) },
    { id: id(), Title: 'לעדכן מחירון חודשי', Status: 'Doing', Priority: 'Medium', Assignee: 'נעם', DueDate: d(0) },
    { id: id(), Title: 'הצעת מחיר ל-10 מחשבים (אבי מזרחי)', Status: 'Todo', Priority: 'High', Assignee: 'נעם', DueDate: d(0) },
    { id: id(), Title: 'לחדש OAuth של Google ב-n8n', Status: 'Stuck', Priority: 'Medium', Assignee: 'נעם' },
    { id: id(), Title: 'להריץ WF7 אחרי עדכון קטלוג', Status: 'Done', Priority: 'Low', Assignee: 'נעם' }
  ],
  Tickets: [
    { id: id(), TicketId: 'TKT-DEMO-01', Subject: 'אוזניות Sony – צד שמאל לא עובד', Status: 'Replacement sent', SlaStatus: 'On track', Priority: 'High', Channel: 'Email', Category: 'Defect', CustomerName: 'אלון גבאי', OrderId: 'ORD-1002', Product: 'אוזניות Sony WH-1000XM5', Resolution: 'Replacement', ReplacementSKU: 'SNY-XM5', ReplacementQty: 1, StockUpdated: true, Owner: 'נעם', SlaDue: new Date(Date.now() + 2 * 3600e3).toISOString() },
    { id: id(), TicketId: 'TKT-DEMO-02', Subject: 'המשלוח מתעכב', Status: 'In progress', SlaStatus: 'Breached', Priority: 'Medium', Channel: 'Telegram', Category: 'Delivery', CustomerName: 'שירה נחום', OrderId: 'ORD-1003', Product: 'JBL Flip 6', Owner: 'נעם', SlaDue: new Date(Date.now() - 6 * 3600e3).toISOString() },
    { id: id(), TicketId: 'TKT-DEMO-03', Subject: 'חויבתי פעמיים', Status: 'New', SlaStatus: 'At risk', Priority: 'High', Channel: 'Telegram', Category: 'Billing', CustomerName: 'רונית שגיא', OrderId: 'ORD-1001', SlaDue: new Date(Date.now() + 40 * 60e3).toISOString() },
    { id: id(), TicketId: 'TKT-DEMO-04', Subject: 'איך מחברים את המסך ב-USB-C', Status: 'Resolved', SlaStatus: 'Met', Priority: 'Low', Channel: 'CRM', Category: 'Service', CustomerName: 'אלון גבאי', Resolution: 'Explanation', SlaDue: new Date(Date.now() - 48 * 3600e3).toISOString() }
  ],
  Suppliers: [],
  ErrorLog: [
    { id: id(), Workflow: 'WF8 · Document → PDF → Google Drive', Node: 'Upload HTML to Drive', Message: 'דוגמה: The provided authorization grant is invalid or expired', Mode: 'trigger', ExecutionUrl: 'https://n8n-noam.duckdns.org', createdTime: d(0) }
  ]
};
