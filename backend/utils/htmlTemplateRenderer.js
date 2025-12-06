/**
 * HTML Template Renderer for Certificate Previews
 * Generates HTML representations of certificate templates with multilingual support
 */

const { getTranslation, getFontFamily, getGoogleFontsUrl } = require('./languageTranslations');

class HTMLTemplateRenderer {
  constructor() {
    this.templates = {
      classic: 'Classic',
      modern: 'Modern',
      elegant: 'Elegant',
      minimalist: 'Minimalist',
      professional: 'Professional',
      vintage: 'Vintage',
      contemporary: 'Contemporary',
      luxury: 'Luxury'
    };
  }

  /**
   * Generate HTML preview for a template
   * @param {string} templateType - Template type
   * @param {Object} data - Certificate data (optional, uses sample data if not provided)
   * @param {string} language - Language code (default: 'en')
   * @returns {string} - HTML string
   */
  generatePreview(templateType, data = null, language = 'en') {
    // Use sample data if no data provided
    const sampleData = data || {
      studentName: 'John Doe',
      course: 'Sample Course',
      institution: 'Sample Institution',
      studentEmail: 'student@example.com'
    };

    switch (templateType) {
      case 'classic':
        return this.generateClassicTemplate(sampleData, language);
      case 'modern':
        return this.generateModernTemplate(sampleData, language);
      case 'elegant':
        return this.generateElegantTemplate(sampleData, language);
      case 'minimalist':
        return this.generateMinimalistTemplate(sampleData, language);
      case 'professional':
        return this.generateProfessionalTemplate(sampleData, language);
      case 'vintage':
        return this.generateVintageTemplate(sampleData, language);
      case 'contemporary':
        return this.generateContemporaryTemplate(sampleData, language);
      case 'luxury':
        return this.generateLuxuryTemplate(sampleData, language);
      default:
        return this.generateClassicTemplate(sampleData, language);
    }
  }

  generateClassicTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Classic Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: white;
      padding: 40px;
      position: relative;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .border {
      border: 3px solid #1a237e;
      height: 100%;
      padding: 20px;
      position: relative;
    }
    .top-bar {
      position: absolute;
      top: 20px;
      left: 20px;
      right: 20px;
      height: 10px;
      background: #1a237e;
    }
    .title {
      font-size: 36px;
      color: #1a237e;
      font-weight: bold;
      text-align: center;
      margin-top: 60px;
      letter-spacing: 2px;
    }
    .subtitle {
      font-size: 16px;
      color: #424242;
      text-align: center;
      margin-top: 40px;
    }
    .name {
      font-size: 32px;
      color: #1a237e;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
      font-family: 'Brush Script MT', ${fontFamily};
    }
    .completed {
      font-size: 16px;
      color: #424242;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 24px;
      color: #1976d2;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .institution {
      font-size: 14px;
      color: #424242;
      font-style: italic;
      text-align: center;
      margin-top: 30px;
    }
    .date {
      font-size: 12px;
      color: #757575;
      text-align: center;
      margin-top: 30px;
    }
    .signature {
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .signature-line {
      width: 150px;
      border-top: 1px solid #424242;
      margin: 0 auto 5px;
    }
    .signature-text {
      font-size: 10px;
      color: #424242;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="border">
      <div class="top-bar"></div>
      <div class="title">${t.certificateTitle}</div>
      <div class="subtitle">${t.certifies}</div>
      <div class="name">${data.studentName}</div>
      <div class="completed">${t.hasCompleted}</div>
      <div class="course">${data.course}</div>
      <div class="institution">${t.issuedBy} ${data.institution}</div>
      <div class="date">${t.date}: ${date}</div>
      <div class="signature">
        <div class="signature-line"></div>
        <div class="signature-text">${t.authorizedSignature}</div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateModernTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Modern Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: linear-gradient(135deg, #f5f5f5 0%, #e3f2fd 100%);
      position: relative;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .circle {
      position: absolute;
      top: 40px;
      right: 40px;
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: rgba(25, 118, 210, 0.2);
    }
    .title {
      font-size: 32px;
      color: #1976d2;
      font-weight: bold;
      text-align: center;
      padding-top: 80px;
      letter-spacing: 3px;
    }
    .underline {
      width: 300px;
      height: 2px;
      background: #1976d2;
      margin: 20px auto;
    }
    .name {
      font-size: 28px;
      color: #000000;
      font-weight: bold;
      text-align: center;
      margin-top: 30px;
    }
    .completed {
      font-size: 14px;
      color: #424242;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 22px;
      color: #1976d2;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .badge {
      width: 240px;
      height: 60px;
      background: #1976d2;
      border-radius: 10px;
      margin: 50px auto 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }
    .badge-label {
      font-size: 12px;
      color: white;
      font-weight: bold;
    }
    .badge-institution {
      font-size: 18px;
      color: white;
      font-weight: bold;
      margin-top: 5px;
    }
    .date {
      font-size: 10px;
      color: #757575;
      text-align: center;
      margin-top: 40px;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="circle"></div>
    <div class="title">${t.certificate}</div>
    <div class="underline"></div>
    <div class="name">${data.studentName}</div>
    <div class="completed">${t.hasCompletedShort}</div>
    <div class="course">${data.course}</div>
    <div class="badge">
      <div class="badge-label">${t.issuedByLabel}</div>
      <div class="badge-institution">${data.institution}</div>
    </div>
    <div class="date">${t.issuedOn} ${date}</div>
  </div>
</body>
</html>
    `;
  }

  generateElegantTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Elegant Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: white;
      padding: 50px;
      position: relative;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .outer-border {
      border: 2px solid #5d4037;
      height: 100%;
      padding: 20px;
    }
    .inner-border {
      border: 1px solid #8d6e63;
      height: 100%;
      padding: 30px;
      position: relative;
    }
    .title {
      font-size: 42px;
      color: #5d4037;
      font-weight: bold;
      text-align: center;
      letter-spacing: 2px;
    }
    .subtitle {
      font-size: 18px;
      color: #6d4c41;
      font-style: italic;
      text-align: center;
      margin-top: 10px;
    }
    .divider {
      width: 400px;
      height: 1px;
      background: #8d6e63;
      margin: 30px auto;
    }
    .name {
      font-size: 30px;
      color: #3e2723;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
    }
    .awarded {
      font-size: 14px;
      color: #5d4037;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 26px;
      color: #5d4037;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .institution {
      font-size: 12px;
      color: #6d4c41;
      font-style: italic;
      text-align: center;
      margin-top: 40px;
    }
    .date {
      font-size: 11px;
      color: #5d4037;
      text-align: center;
      margin-top: 20px;
    }
    .signature {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .signature-line {
      width: 300px;
      border-top: 1px solid #8d6e63;
      margin: 0 auto 5px;
    }
    .signature-text {
      font-size: 10px;
      color: #5d4037;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="outer-border">
      <div class="inner-border">
        <div class="title">${t.certificate}</div>
        <div class="subtitle">${t.ofAchievement}</div>
        <div class="divider"></div>
        <div class="name">${data.studentName}</div>
        <div class="awarded">${t.hasBeenAwarded}</div>
        <div class="course">${data.course}</div>
        <div class="institution">${data.institution}</div>
        <div class="date">${date}</div>
        <div class="signature">
          <div class="signature-line"></div>
          <div class="signature-text">${t.authorizedSignature}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateMinimalistTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Minimalist Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: white;
      position: relative;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .top-bar {
      width: 100%;
      height: 8px;
      background: #212121;
    }
    .content {
      padding: 40px 60px;
    }
    .title {
      font-size: 28px;
      color: #212121;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
    }
    .name {
      font-size: 36px;
      color: #212121;
      font-weight: bold;
      text-align: center;
      margin-top: 60px;
    }
    .line {
      width: 300px;
      height: 1px;
      background: #757575;
      margin: 40px auto;
    }
    .course {
      font-size: 20px;
      color: #424242;
      text-align: center;
    }
    .institution {
      font-size: 14px;
      color: #757575;
      text-align: center;
      margin-top: 40px;
    }
    .date {
      font-size: 12px;
      color: #9e9e9e;
      text-align: center;
      position: absolute;
      bottom: 60px;
      left: 50%;
      transform: translateX(-50%);
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="top-bar"></div>
    <div class="content">
      <div class="title">${t.certificateTitle}</div>
      <div class="name">${data.studentName}</div>
      <div class="line"></div>
      <div class="course">${data.course}</div>
      <div class="institution">${data.institution}</div>
      <div class="date">${date}</div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateProfessionalTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Professional Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: white;
      position: relative;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .header {
      width: 100%;
      height: 120px;
      background: #1a237e;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }
    .header-title {
      font-size: 24px;
      color: white;
      font-weight: bold;
      letter-spacing: 2px;
    }
    .header-institution {
      font-size: 14px;
      color: white;
      margin-top: 10px;
    }
    .content {
      padding: 60px;
    }
    .certifies {
      font-size: 16px;
      color: #424242;
      text-align: center;
    }
    .name {
      font-size: 34px;
      color: #1a237e;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
    }
    .completed {
      font-size: 16px;
      color: #424242;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 26px;
      color: #1976d2;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .date {
      font-size: 11px;
      color: #757575;
      text-align: center;
      margin-top: 60px;
    }
    .email {
      font-size: 10px;
      color: #9e9e9e;
      text-align: center;
      margin-top: 10px;
    }
    .signature {
      position: absolute;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .signature-line {
      width: 300px;
      border-top: 1px solid #1a237e;
      margin: 0 auto 5px;
    }
    .signature-text {
      font-size: 10px;
      color: #424242;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="header">
      <div class="header-title">${t.certificateOfAchievement}</div>
      <div class="header-institution">${data.institution}</div>
    </div>
    <div class="content">
      <div class="certifies">${t.thisCertifies}</div>
      <div class="name">${data.studentName}</div>
      <div class="completed">${t.hasCompleted}</div>
      <div class="course">${data.course}</div>
      <div class="date">${t.issuedOn} ${date}</div>
      ${data.studentEmail ? `<div class="email">Email: ${data.studentEmail}</div>` : ''}
    </div>
    <div class="signature">
      <div class="signature-line"></div>
      <div class="signature-text">${t.authorizedSignature}</div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateVintageTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vintage Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: #faf8f3;
      padding: 60px;
      position: relative;
      box-shadow: 0 8px 32px rgba(0,0,0,0.15);
    }
    .outer-border {
      border: 4px solid #8b6914;
      height: 100%;
      padding: 20px;
      position: relative;
    }
    .inner-border {
      border: 2px solid #d4af37;
      height: 100%;
      padding: 30px;
    }
    .corner {
      position: absolute;
      width: 30px;
      height: 30px;
      border: 3px solid #8b6914;
    }
    .corner-tl { top: 0; left: 0; border-right: none; border-bottom: none; }
    .corner-tr { top: 0; right: 0; border-left: none; border-bottom: none; }
    .corner-bl { bottom: 0; left: 0; border-right: none; border-top: none; }
    .corner-br { bottom: 0; right: 0; border-left: none; border-top: none; }
    .title {
      font-size: 38px;
      color: #8b6914;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
      letter-spacing: 3px;
    }
    .divider {
      width: 360px;
      height: 2px;
      background: #d4af37;
      margin: 20px auto;
      position: relative;
    }
    .divider::after {
      content: '';
      position: absolute;
      top: 3px;
      left: 0;
      width: 100%;
      height: 1px;
      background: #8b6914;
    }
    .certifies {
      font-size: 15px;
      color: #5d4037;
      text-align: center;
      margin-top: 20px;
    }
    .name {
      font-size: 36px;
      color: #8b6914;
      font-weight: bold;
      text-align: center;
      margin-top: 30px;
    }
    .completed {
      font-size: 15px;
      color: #5d4037;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 26px;
      color: #8b6914;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .institution {
      font-size: 13px;
      color: #5d4037;
      text-align: center;
      margin-top: 40px;
    }
    .date {
      font-size: 11px;
      color: #8b6914;
      text-align: center;
      margin-top: 30px;
    }
    .signature {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .signature-line {
      width: 360px;
      border-top: 2px solid #d4af37;
      margin: 0 auto 5px;
    }
    .signature-text {
      font-size: 9px;
      color: #5d4037;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="outer-border">
      <div class="corner corner-tl"></div>
      <div class="corner corner-tr"></div>
      <div class="corner corner-bl"></div>
      <div class="corner corner-br"></div>
      <div class="inner-border">
        <div class="title">${t.certificateTitle}</div>
        <div class="divider"></div>
        <div class="certifies">${t.certifies}</div>
        <div class="name">${data.studentName}</div>
        <div class="completed">${t.hasCompleted}</div>
        <div class="course">${data.course}</div>
        <div class="institution">${t.issuedBy} ${data.institution}</div>
        <div class="date">${t.date}: ${date}</div>
        <div class="signature">
          <div class="signature-line"></div>
          <div class="signature-text">${t.authorizedSignature}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateContemporaryTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contemporary Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    }
    .shape {
      position: absolute;
      background: rgba(255,255,255,0.1);
    }
    .shape-1 {
      width: 200px;
      height: 200px;
      border-radius: 50%;
      top: -50px;
      right: -50px;
      background: rgba(118, 75, 162, 0.3);
    }
    .shape-2 {
      width: 150px;
      height: 150px;
      border-radius: 50%;
      bottom: -30px;
      left: -30px;
      background: rgba(240, 147, 251, 0.2);
    }
    .content {
      background: #f5f7fa;
      margin: 0;
      height: 408px;
      padding: 60px;
      position: absolute;
      bottom: 0;
      width: 100%;
    }
    .title {
      font-size: 34px;
      color: white;
      font-weight: bold;
      text-align: center;
      padding-top: 80px;
      letter-spacing: 2px;
    }
    .divider {
      width: 200px;
      height: 4px;
      background: white;
      margin: 20px auto;
      opacity: 0.8;
    }
    .name {
      font-size: 40px;
      color: #2d3748;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
    }
    .completed {
      font-size: 14px;
      color: #718096;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 28px;
      color: #667eea;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .card {
      width: 280px;
      height: 70px;
      background: white;
      border-radius: 15px;
      margin: 50px auto 0;
      padding: 15px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      border: 2px solid #e2e8f0;
    }
    .card-label {
      font-size: 10px;
      color: #a0aec0;
      font-weight: bold;
      text-align: center;
    }
    .card-institution {
      font-size: 18px;
      color: #2d3748;
      font-weight: bold;
      text-align: center;
      margin-top: 5px;
    }
    .date {
      font-size: 10px;
      color: #a0aec0;
      text-align: center;
      margin-top: 40px;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="shape shape-1"></div>
    <div class="shape shape-2"></div>
    <div class="title">${t.certificate}</div>
    <div class="divider"></div>
    <div class="content">
      <div class="name">${data.studentName}</div>
      <div class="completed">${t.hasCompletedShort}</div>
      <div class="course">${data.course}</div>
      <div class="card">
        <div class="card-label">${t.issuedByLabel}</div>
        <div class="card-institution">${data.institution}</div>
      </div>
      <div class="date">${t.issuedOn} ${date}</div>
    </div>
  </div>
</body>
</html>
    `;
  }

  generateLuxuryTemplate(data, language = 'en') {
    const t = getTranslation(language);
    const fontFamily = getFontFamily(language);
    const googleFontsUrl = getGoogleFontsUrl(language);
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Luxury Certificate</title>
  ${googleFontsUrl ? `<link href="${googleFontsUrl}" rel="stylesheet">` : ''}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #1a1a1a;
      padding: 20px;
    }
    .certificate {
      width: 792px;
      height: 612px;
      background: #1a1a1a;
      padding: 40px;
      position: relative;
      box-shadow: 0 8px 48px rgba(212, 175, 55, 0.3);
    }
    .outer-border {
      border: 5px solid #d4af37;
      height: 100%;
      padding: 20px;
      position: relative;
    }
    .inner-border {
      border: 2px solid #ffd700;
      height: 100%;
      padding: 30px;
    }
    .corner {
      position: absolute;
      width: 30px;
      height: 30px;
      border: 3px solid #d4af37;
    }
    .corner-tl { top: 0; left: 0; border-right: none; border-bottom: none; }
    .corner-tr { top: 0; right: 0; border-left: none; border-bottom: none; }
    .corner-bl { bottom: 0; left: 0; border-right: none; border-top: none; }
    .corner-br { bottom: 0; right: 0; border-left: none; border-top: none; }
    .title {
      font-size: 42px;
      color: #d4af37;
      font-weight: bold;
      text-align: center;
      margin-top: 20px;
      letter-spacing: 3px;
    }
    .divider {
      width: 400px;
      height: 3px;
      background: #d4af37;
      margin: 20px auto;
      position: relative;
    }
    .divider::after {
      content: '';
      position: absolute;
      top: 3px;
      left: 0;
      width: 100%;
      height: 1px;
      background: #ffd700;
    }
    .certifies {
      font-size: 16px;
      color: #e0e0e0;
      text-align: center;
      margin-top: 20px;
    }
    .name {
      font-size: 38px;
      color: #d4af37;
      font-weight: bold;
      text-align: center;
      margin-top: 30px;
    }
    .completed {
      font-size: 15px;
      color: #b0b0b0;
      text-align: center;
      margin-top: 30px;
    }
    .course {
      font-size: 30px;
      color: #ffd700;
      font-weight: bold;
      text-align: center;
      margin-top: 15px;
    }
    .institution {
      font-size: 14px;
      color: #d4af37;
      font-weight: bold;
      text-align: center;
      margin-top: 40px;
    }
    .date {
      font-size: 12px;
      color: #a0a0a0;
      text-align: center;
      margin-top: 30px;
    }
    .signature {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
    }
    .signature-line {
      width: 400px;
      border-top: 2px solid #d4af37;
      margin: 0 auto 5px;
    }
    .signature-text {
      font-size: 10px;
      color: #d4af37;
    }
    .seal {
      position: absolute;
      bottom: 30px;
      right: 50px;
      width: 50px;
      height: 50px;
      border: 3px solid #d4af37;
      border-radius: 50%;
    }
    .seal::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 30px;
      height: 30px;
      border: 1px solid #ffd700;
      border-radius: 50%;
    }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="outer-border">
      <div class="corner corner-tl"></div>
      <div class="corner corner-tr"></div>
      <div class="corner corner-bl"></div>
      <div class="corner corner-br"></div>
      <div class="inner-border">
        <div class="title">${t.certificateOfAchievement}</div>
        <div class="divider"></div>
        <div class="certifies">${t.thisCertifies}</div>
        <div class="name">${data.studentName}</div>
        <div class="completed">${t.hasCompleted}</div>
        <div class="course">${data.course}</div>
        <div class="institution">${data.institution}</div>
        <div class="date">${t.issuedOn} ${date}</div>
        <div class="signature">
          <div class="signature-line"></div>
          <div class="signature-text">${t.authorizedSignature}</div>
        </div>
        <div class="seal"></div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
  }

  getAvailableTemplates() {
    return Object.keys(this.templates).map(key => ({
      id: key,
      name: this.templates[key]
    }));
  }
}

module.exports = new HTMLTemplateRenderer();
