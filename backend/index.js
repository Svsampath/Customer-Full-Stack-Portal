const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const X2JS = require('x2js');  // ✅ Add this at top
const x2js = new X2JS();
const request = require("request");
const { XMLParser } = require("fast-xml-parser");
const xml2js = require('xml2js');
const axios = require('axios');
const app = express();
const PORT = 3000;


// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// ✅ Login Route
app.post("/custlogin", (req, res) => {
  const { username, password } = req.body;
  console.log(req.body);

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZSAM_CUV_FM>
          <CUSTOMER_ID>${username}</CUSTOMER_ID>
          <PASSWORD>${password}</PASSWORD>
        </urn:ZSAM_CUV_FM>
      </soapenv:Body>
    </soapenv:Envelope>`;

  const options = {
    method: "POST",
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsam_cuv_fm?sap-client=100',
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
      'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody
  };

  request(options, (error, response, body) => {
    if (error) {
      console.error("🛑 SOAP Request Error:", error);
      return res.status(500).json({ error: "SOAP Request Failed" });
    }

    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",

    });
        console.log(" Parsed Response:", body);


    try {
       const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_FMResponse?.OUTPUT;
        console.log(" Parsed Response:", finalOut);
        res.send({result:finalOut})
    } catch (err) {
      console.error("🛑 XML Parse Error:", err);
      return res.status(500).json({ error: "Failed to parse SOAP XML response" });
    }
  });
});

app.post('/custprofile', (req, res) => {
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZSAM_CUV_PROFILE_FM>
          <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
        </urn:ZSAM_CUV_PROFILE_FM>
      </soapenv:Body>
    </soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_profile_fm?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5', 
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);

try {
    const responseBody = jsonResponse?.Envelope?.Body;
const profile = responseBody?.ZSAM_CUV_PROFILE_FMResponse?.OUTPUT;

if (profile) {
    res.send({
        CUSTOMER_ID: profile.CUSTOMER_ID,
        FIRSTNAME: profile.FIRSTNAME,
        CITY: profile.CITY,
        COUNTRY: profile.COUNTRY,
        POSTALCODE: profile.POSTALCODE,
        STREET: profile.STREET
    });
} else {
    console.log("SAP response structure:", JSON.stringify(responseBody, null, 2));
    res.status(500).send({ error: 'Invalid SAP response', raw: responseBody });
}

} catch (err) {
    console.error("Parsing error:", err);
    res.status(500).send({ error: "Parsing failed", details: err.message });
}
  

    });
});

app.post('/custinquiry', (req, res) => {
    // const customerId = 3; // Hardcoded
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_INQUIRES_FM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_INQUIRES_FM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_inquiry_fm?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }

        // Just return the raw XML response from SAP
        // res.set('Content-Type', 'application/xml');
        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_INQUIRES_FMResponse?.INQ_OUTPUT?.item;
        console.log("Parsed Inquiry Response:", finalOut);
        res.status(200).send(finalOut);
    });
});

app.post('/custsales', (req, res) => {
    // const customerId = 3; // Hardcoded
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_SALESORD_FM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_SALESORD_FM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_salesord_fm?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_SALESORD_FMResponse?.SAL_OUTPUT?.item;
        console.log("Parsed Inquiry Response:", finalOut);
        res.status(200).send(finalOut);

        // Just return the raw XML response from SAP
        //res.set('Content-Type', 'application/xml');
       // res.status(200).send(body);
    });
});

app.post('/custdelivery', (req, res) => {
    // const customerId = 3; // Hardcoded
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_LISTOFDELI_FM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_LISTOFDELI_FM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_listofdeli_fm?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }

const x2js = new X2JS();
console.log("body",body)
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_LISTOFDELI_FMResponse?.LIS_OUTPUT?.item;
        console.log("Parsed Cust delivery Response:", finalOut);
        res.status(200).send(finalOut);
    });
});

//memo
app.post('/custmemos', (req, res) => {
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_DEBIT_MEMO_FM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_DEBIT_MEMO_FM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/yrfc_sam_memos?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5', // Your Basic Auth
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP memo request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }

        const x2js = new X2JS();
        //console.log("body",body);
        const jsonResponse = x2js.xml2js(body)
       
        console.log("Raw SOAP Response:", jsonResponse);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_DEBIT_MEMO_FMResponse?.MEM_OUTPUT?.item;
        console.log("Parsed Memo Response:", finalOut);
        res.status(200).send(finalOut);
    });  
});



app.post('/custoverallsales', (req, res) => {
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_OVERALL_SALES_FM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_OVERALL_SALES_FM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_ovesales_fm?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP overall sales request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }

const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_OVERALL_SALES_FMResponse?.OVE_OUTPUT?.item;
        console.log("Parsed Inquiry Response:", finalOut);
        res.status(200).send(finalOut);
    });
});


app.post('/custaging', (req, res) => {
  const { customerId } = req.body;

  if (!customerId) {
    return res.status(400).json({ error: 'Missing customerId' });
  }

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZSAM_PAYMENTS_AGING_TT>
          <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
        </urn:ZSAM_PAYMENTS_AGING_TT>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_aging_fm?sap-client=100',
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
      'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody
  };

  request(options, (error, response, body) => {
    if (error) {
      console.error("❌ SAP request failed:", error);
      return res.status(502).json({ error: "SAP system error" });
    }

    const x2js = new X2JS();
    let jsonResponse;

    try {
      jsonResponse = x2js.xml2js(body);
    } catch (parseErr) {
      console.error("❌ XML Parse Error:", parseErr);
      return res.status(500).json({ error: "Failed to parse SAP response" });
    }

    const items = jsonResponse?.Envelope?.Body?.ZSAM_PAYMENTS_AGING_TTResponse?.PAY_OUTPUT?.item;

    if (!items) {
      console.warn("⚠️ No aging items returned for customer:", customerId);
      return res.status(200).json([]);  // ✅ Return empty array instead of undefined
    }

    console.log("✔ Final Aging Output:", items);
    res.status(200).json(items);  // ✅ Always send valid JSON
  });
});

app.post('/custinvoicelist', (req, res) => {
    const { customerId } = req.body;

    const soapBody = `
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZSAM_CUV_FM_INVOICE_TM>
        <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
      </urn:ZSAM_CUV_FM_INVOICE_TM>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfccuvinvoice_crted?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("SAP overall sales request error:", error);
            return res.status(502).json({ error: "Failed to contact SAP system" });
        }
const x2js = new X2JS();
console.log(body)
        const jsonResponse = x2js.xml2js(body);
        const finalOut = jsonResponse?.Envelope?.Body?.ZSAM_CUV_FM_INVOICE_TMResponse?.INV_OUTPUT?.item;
        console.log("Parsed Inquiry Response:", finalOut);
        res.status(200).send(finalOut);
    });
});

app.post('/custinvoicefile', (req, res) => {
  const { customerId, vbeln } = req.body;

  const soapBody = `
    <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                      xmlns:urn="urn:sap-com:document:sap:rfc:functions">
      <soapenv:Header/>
      <soapenv:Body>
        <urn:ZSAM_CUV_INVOICEFORM_FM>
          <CUSTOMER_ID>${customerId}</CUSTOMER_ID>
          <DOC_NO>${vbeln}</DOC_NO>
        </urn:ZSAM_CUV_INVOICEFORM_FM>
      </soapenv:Body>
    </soapenv:Envelope>
  `;

  const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zrfcsamcuv_invoiceform_fm?sap-client=100',
    headers: {
      'Content-Type': 'text/xml;charset=UTF-8',
      'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
      'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody
  };

  request(options, async (error, response, body) => {
    if (error) {
      console.error("SAP invoice file request error:", error);
      return res.status(502).send("Failed to contact SAP system");
    }

    try {
      const parser = new xml2js.Parser({
        explicitArray: false,
        ignoreAttrs: true,
        tagNameProcessors: [xml2js.processors.stripPrefix]
      });

      const result = await parser.parseStringPromise(body);

      const envelope = result.Envelope || result['soap-env:Envelope'];
      const responseBody = envelope.Body || envelope['soap-env:Body'];
      const fmResponse = responseBody.ZSAM_CUV_INVOICEFORM_FMResponse || responseBody['n0:ZSAM_CUV_INVOICEFORM_FMResponse'];

      const base64PDF = fmResponse?.PDF_OUTPUT;

      if (!base64PDF || !base64PDF.startsWith("JVBER")) {
        console.error("PDF not found. Full SOAP Response:", JSON.stringify(result, null, 2));
        return res.status(500).json({
          error: 'PDF content not found in SAP response',
          sapResponse: result
        });
      }

      // Convert base64 to binary
      const pdfBuffer = Buffer.from(base64PDF, 'base64');

      // Send as downloadable file
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=invoice_${vbeln}.pdf`);
      res.send(pdfBuffer);

    } catch (err) {
      console.error("Parsing or PDF response error:", err.message);
      res.status(500).json({
        error: 'Failed to parse SAP response or extract PDF',
        details: err.message,
        raw: body
      });
    }
  });
});


// ✅ Server Listener
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
