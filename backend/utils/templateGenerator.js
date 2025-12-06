const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { getTranslation } = require('./languageTranslations');

// Font configuration
const fontsDir = path.join(__dirname, '..', 'fonts');
const fontMap = {
  'hi': { regular: 'NotoSansDevanagari-Regular.ttf', bold: 'NotoSansDevanagari-Bold.ttf' }, // Hindi
  'ta': { regular: 'NotoSansTamil-Regular.ttf', bold: 'NotoSansTamil-Bold.ttf' }, // Tamil
  'te': { regular: 'NotoSansTelugu-Regular.ttf', bold: 'NotoSansTelugu-Bold.ttf' }, // Telugu
  'bn': { regular: 'NotoSansBengali-Regular.ttf', bold: 'NotoSansBengali-Bold.ttf' }, // Bengali
  'gu': { regular: 'NotoSansGujarati-Regular.ttf', bold: 'NotoSansGujarati-Bold.ttf' }, // Gujarati
  'kn': { regular: 'NotoSansKannada-Regular.ttf', bold: 'NotoSansKannada-Bold.ttf' }  // Kannada
};

class TemplateGenerator {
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
    this.fontsDir = fontsDir;
    this.registeredFonts = new Map(); // Cache for registered font names
  }

  /**
   * Register all fonts with a PDFDocument instance
   * @param {PDFDocument} doc - PDFDocument instance
   */
  registerFonts(doc) {
    // Clear previous registrations for this document
    this.registeredFonts.clear();
    
    // Register all fonts from fontMap
    for (const [langCode, fonts] of Object.entries(fontMap)) {
      for (const [weight, fontFile] of Object.entries(fonts)) {
        const fontPath = path.resolve(path.join(this.fontsDir, fontFile));
        
        // Check if font file exists
        if (fs.existsSync(fontPath)) {
          const fontName = `NotoSans-${langCode}-${weight}`;
          try {
            // Use absolute path for font registration
            doc.registerFont(fontName, fontPath);
            this.registeredFonts.set(`${langCode}-${weight}`, fontName);
            console.log(`[TemplateGenerator] ✓ Registered font: ${fontName} from ${fontPath}`);
          } catch (error) {
            console.error(`[TemplateGenerator] ✗ Failed to register font ${fontName} from ${fontPath}:`, error.message);
            console.error(`[TemplateGenerator] Error stack:`, error.stack);
          }
        } else {
          console.warn(`[TemplateGenerator] Font file not found: ${fontPath}`);
        }
      }
    }
    
    // Log summary
    console.log(`[TemplateGenerator] Font registration complete. Registered ${this.registeredFonts.size} fonts.`);
  }

  /**
   * Get registered font name for a language
   * @param {string} language - Language code
   * @param {string} weight - Font weight ('regular' or 'bold')
   * @returns {string} - Registered font name or Helvetica font name
   */
  getFontName(language, weight = 'regular') {
    // For English, use default Helvetica fonts
    if (language === 'en') {
      return weight === 'bold' ? 'Helvetica-Bold' : 'Helvetica';
    }

    // Get registered font name from cache
    const fontKey = `${language}-${weight}`;
    const registeredFontName = this.registeredFonts.get(fontKey);
    
    if (registeredFontName) {
      return registeredFontName;
    }

    // Fallback: try to construct font name (in case registration happened elsewhere)
    const fontFile = fontMap[language]?.[weight];
    if (fontFile) {
      const fontPath = path.join(this.fontsDir, fontFile);
      if (fs.existsSync(fontPath)) {
        // Return a constructed name that might work if font was registered
        return `NotoSans-${language}-${weight}`;
      }
    }

    console.warn(`[TemplateGenerator] No registered font for language: ${language}, weight: ${weight}, using Helvetica`);
    return weight === 'bold' ? 'Helvetica-Bold' : 'Helvetica';
  }

  /**
   * Safely set font on PDFDocument
   * @param {PDFDocument} doc - PDFDocument instance
   * @param {string} language - Language code
   * @param {string} weight - Font weight ('regular' or 'bold')
   * @returns {string} - The font that was actually set
   */
  safeSetFont(doc, language, weight = 'regular') {
    const fontName = this.getFontName(language, weight);
    try {
      // Try to use the registered font
      doc.font(fontName);
      // Verify the font was set correctly by checking if it's a registered font
      if (fontName !== 'Helvetica' && fontName !== 'Helvetica-Bold') {
        console.log(`[TemplateGenerator] Using font: ${fontName} for language: ${language}, weight: ${weight}`);
      }
      return fontName;
    } catch (error) {
      const fallback = weight === 'bold' ? 'Helvetica-Bold' : 'Helvetica';
      console.warn(`[TemplateGenerator] Font ${fontName} failed, using ${fallback}:`, error.message);
      console.warn(`[TemplateGenerator] Language: ${language}, Weight: ${weight}`);
      try {
        doc.font(fallback);
        return fallback;
      } catch (fallbackError) {
        console.error(`[TemplateGenerator] Even fallback font failed:`, fallbackError.message);
        // Last resort - use default
        doc.font('Helvetica');
        return 'Helvetica';
      }
    }
  }

  /**
   * Generate certificate PDF from template
   * @param {Object} data - Certificate data
   * @param {string} data.studentName - Student name
   * @param {string} data.course - Course name
   * @param {string} data.institution - Institution name
   * @param {string} data.studentEmail - Student email (optional)
   * @param {string} templateType - Template type to use
   * @returns {string} - Path to generated PDF file
   */
  async generateCertificate(data, templateType = 'classic') {
    const { studentName, course, institution, studentEmail, language = 'en' } = data;
    const outputDir = path.join(__dirname, '..', 'uploads');

    // Ensure uploads directory exists
    console.log('[TemplateGenerator] Checking output directory:', outputDir);
    try {
      if (!fs.existsSync(outputDir)) {
        console.log('[TemplateGenerator] Creating output directory...');
        fs.mkdirSync(outputDir, { recursive: true });
        console.log('[TemplateGenerator] Output directory created');
      } else {
        console.log('[TemplateGenerator] Output directory exists');
      }
      
      // Verify directory is writable
      fs.accessSync(outputDir, fs.constants.W_OK);
      console.log('[TemplateGenerator] Output directory is writable');
    } catch (dirError) {
      console.error('[TemplateGenerator] Error with output directory:', dirError);
      throw new Error(`Cannot access uploads directory: ${dirError.message}`);
    }

    const fileName = `certificate-${Date.now()}-${Math.round(Math.random() * 1E9)}.pdf`;
    const filePath = path.join(outputDir, fileName);
    // Use absolute path for writeStream
    const absoluteFilePath = path.resolve(filePath);
    console.log('[TemplateGenerator] Target file path (absolute):', absoluteFilePath);

    const doc = new PDFDocument({
      size: 'LETTER',
      layout: 'landscape',
      margins: { top: 50, bottom: 50, left: 50, right: 50 }
    });

    // Register all fonts with PDFDocument before use
    console.log('[TemplateGenerator] Registering fonts...');
    this.registerFonts(doc);
    console.log('[TemplateGenerator] Fonts registered successfully');

    // Create write stream with absolute path and pipe PDF to file
    console.log('[TemplateGenerator] Creating write stream...');
    let writeStream;
    try {
      writeStream = fs.createWriteStream(absoluteFilePath);
      console.log('[TemplateGenerator] Write stream created successfully');
    } catch (streamError) {
      console.error('[TemplateGenerator] Failed to create write stream:', streamError);
      throw new Error(`Failed to create write stream: ${streamError.message}`);
    }
    
    doc.pipe(writeStream);
    console.log('[TemplateGenerator] PDF document piped to write stream');

    // Wait for PDF to be written before ending
    return new Promise((resolve, reject) => {
      let resolved = false;
      
      console.log('[TemplateGenerator] Starting PDF generation, target path:', absoluteFilePath);
      console.log('[TemplateGenerator] Write stream file descriptor:', writeStream.fd);
      
      // Set up error handlers FIRST
      doc.on('error', (error) => {
        if (!resolved) {
          resolved = true;
          console.error('[TemplateGenerator] PDF document error:', error);
          reject(error);
        }
      });
      
      writeStream.on('error', (error) => {
        if (!resolved) {
          resolved = true;
          console.error('[TemplateGenerator] Write stream error:', error);
          reject(error);
        }
      });
      
      // Listen for finish event (data written to stream)
      // This is the primary event we wait for
      let finishFired = false;
      writeStream.on('finish', () => {
        finishFired = true;
        console.log('[TemplateGenerator] Write stream finished (all data written)');
        
        if (!resolved) {
          // Start checking for file after finish
          // Use a small delay to ensure file system has flushed
          setTimeout(() => {
            console.log('[TemplateGenerator] Starting file verification after finish event...');
            verifyFile();
          }, 500);
        }
      });
      
      // Listen for close event (file handle closed) as backup
      let closeFired = false;
      writeStream.on('close', () => {
        closeFired = true;
        console.log('[TemplateGenerator] Write stream closed (file handle closed)');
        
        // Only use close event if finish didn't fire (shouldn't happen, but safety)
        if (!finishFired && !resolved) {
          console.log('[TemplateGenerator] Close fired but finish did not - using close event');
          setTimeout(() => verifyFile(), 500);
        }
      });
      
      // Function to verify file exists and has content
      const verifyFile = () => {
        if (resolved) {
          console.log('[TemplateGenerator] Already resolved, skipping verification');
          return;
        }
        
        let checkRetries = 0;
        const maxRetries = 30; // Increased retries
        
        const checkFile = () => {
          if (resolved) return;
          
          try {
            if (fs.existsSync(absoluteFilePath)) {
              const stats = fs.statSync(absoluteFilePath);
              console.log(`[TemplateGenerator] File exists, size: ${stats.size} bytes (check ${checkRetries + 1}/${maxRetries})`);
              
              if (stats.size > 0) {
                // Verify file is readable before resolving
                try {
                  const testRead = fs.readFileSync(absoluteFilePath);
                  console.log(`[TemplateGenerator] File read test: stats=${stats.size}, buffer=${testRead.length}`);
                  
                  if (testRead.length === stats.size && testRead.length > 0) {
                    // Double-check: verify it's actually a PDF (starts with %PDF)
                    const pdfHeader = testRead.slice(0, 4).toString();
                    if (pdfHeader === '%PDF') {
                      if (!resolved) {
                        resolved = true;
                        console.log('[TemplateGenerator] ✓✓✓ PDF file created and verified successfully! ✓✓✓');
                        console.log('[TemplateGenerator] Path:', absoluteFilePath);
                        console.log('[TemplateGenerator] Size:', stats.size, 'bytes');
                        console.log('[TemplateGenerator] PDF header verified:', pdfHeader);
                        resolve(absoluteFilePath);
                      }
                      return;
                    } else {
                      console.error(`[TemplateGenerator] File is not a valid PDF! Header: ${pdfHeader}`);
                      if (checkRetries < 5) {
                        checkRetries++;
                        setTimeout(checkFile, 500);
                        return;
                      }
                    }
                  } else {
                    console.log(`[TemplateGenerator] File size mismatch: stats=${stats.size}, read=${testRead.length}`);
                  }
                } catch (readTestError) {
                  console.error('[TemplateGenerator] File exists but cannot be read:', readTestError.message);
                  console.error('[TemplateGenerator] Read error details:', readTestError);
                  if (checkRetries < 15) {
                    checkRetries++;
                    console.log(`[TemplateGenerator] File not readable yet, retry ${checkRetries}/15...`);
                    setTimeout(checkFile, 500);
                    return;
                  }
                }
              } else if (checkRetries < 15) {
                // File exists but is 0 bytes, wait more
                checkRetries++;
                console.log(`[TemplateGenerator] File is 0 bytes, retry ${checkRetries}/15...`);
                setTimeout(checkFile, 500);
                return;
              } else {
                if (!resolved) {
                  resolved = true;
                  reject(new Error('PDF file was created but is empty (0 bytes) - template generation may have failed'));
                }
                return;
              }
            } else {
              // File doesn't exist yet
              checkRetries++;
              if (checkRetries < maxRetries) {
                console.log(`[TemplateGenerator] File not found yet, retry ${checkRetries}/${maxRetries}...`);
                setTimeout(checkFile, 500);
              } else {
                if (!resolved) {
                  resolved = true;
                  console.error('[TemplateGenerator] File was never created at:', absoluteFilePath);
                  console.error('[TemplateGenerator] Finish event fired:', finishFired);
                  console.error('[TemplateGenerator] Close event fired:', closeFired);
                  console.error('[TemplateGenerator] Checking if uploads directory exists...');
                  const uploadsDir = path.dirname(absoluteFilePath);
                  console.error('[TemplateGenerator] Uploads directory exists:', fs.existsSync(uploadsDir));
                  if (fs.existsSync(uploadsDir)) {
                    try {
                      const files = fs.readdirSync(uploadsDir);
                      console.error('[TemplateGenerator] Files in uploads:', files.slice(-5));
                    } catch (e) {
                      console.error('[TemplateGenerator] Could not list uploads directory');
                    }
                  }
                  reject(new Error(`PDF file was not created at: ${absoluteFilePath} after ${maxRetries} retries. Finish: ${finishFired}, Close: ${closeFired}`));
                }
              }
            }
          } catch (checkError) {
            console.error('[TemplateGenerator] Error checking file:', checkError);
            console.error('[TemplateGenerator] Check error stack:', checkError.stack);
            if (checkRetries < maxRetries) {
              checkRetries++;
              setTimeout(checkFile, 500);
            } else if (!resolved) {
              resolved = true;
              reject(new Error(`Failed to verify file: ${checkError.message}`));
            }
          }
        };
        
        checkFile();
      };
      
      // Generate based on template type AFTER setting up handlers
      console.log('[TemplateGenerator] Generating template:', templateType);
      console.log('[TemplateGenerator] Language:', language);
      try {
        switch (templateType) {
          case 'classic':
            this.generateClassicTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'modern':
            this.generateModernTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'elegant':
            this.generateElegantTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'minimalist':
            this.generateMinimalistTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'professional':
            this.generateProfessionalTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'vintage':
            this.generateVintageTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'contemporary':
            this.generateContemporaryTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          case 'luxury':
            this.generateLuxuryTemplate(doc, studentName, course, institution, studentEmail, language);
            break;
          default:
            this.generateClassicTemplate(doc, studentName, course, institution, studentEmail, language);
        }
        console.log('[TemplateGenerator] Template content added, ending document...');
      } catch (templateError) {
        if (!resolved) {
          resolved = true;
          console.error('[TemplateGenerator] Error in template generation:', templateError);
          reject(new Error(`Template generation failed: ${templateError.message}`));
          return;
        }
      }
      
      // End the document - this triggers the write stream
      // IMPORTANT: Call end() AFTER all event handlers are set up
      console.log('[TemplateGenerator] About to call doc.end()...');
      try {
        doc.end();
        console.log('[TemplateGenerator] doc.end() called successfully');
        console.log('[TemplateGenerator] Waiting for writeStream events (finish/close)...');
      } catch (error) {
        if (!resolved) {
          resolved = true;
          console.error('[TemplateGenerator] Error ending document:', error);
          console.error('[TemplateGenerator] Error stack:', error.stack);
          reject(error);
        }
      }
      
      // Timeout safety - also start a periodic check for file existence
      // This ensures we catch the file even if close event doesn't fire
      const timeoutMs = 30000;
      let timeoutCheckCount = 0;
      const maxTimeoutChecks = 60; // 30 seconds / 0.5 second intervals
      
      const timeoutChecker = setInterval(() => {
        timeoutCheckCount++;
        if (resolved) {
          clearInterval(timeoutChecker);
          return;
        }
        
        // Every 500ms, check if file exists (as backup to close event)
        if (fs.existsSync(absoluteFilePath)) {
          try {
            const stats = fs.statSync(absoluteFilePath);
            if (stats.size > 0) {
              // Verify file is readable
              try {
                const testRead = fs.readFileSync(absoluteFilePath);
                if (testRead.length === stats.size && testRead.length > 0) {
                  if (!resolved) {
                    resolved = true;
                    clearInterval(timeoutChecker);
                    console.log('[TemplateGenerator] ✓ File found and verified via timeout checker!');
                    console.log('[TemplateGenerator] Path:', absoluteFilePath);
                    console.log('[TemplateGenerator] Size:', stats.size, 'bytes');
                    resolve(absoluteFilePath);
                  }
                }
              } catch (readTestError) {
                // File exists but not readable yet, continue checking
              }
            }
          } catch (statError) {
            // Ignore stat errors in timeout checker
          }
        }
        
        if (timeoutCheckCount >= maxTimeoutChecks) {
          clearInterval(timeoutChecker);
          if (!resolved) {
            resolved = true;
            console.error('[TemplateGenerator] Timeout reached, file still not found');
            console.error('[TemplateGenerator] Expected path:', absoluteFilePath);
            console.error('[TemplateGenerator] Directory exists:', fs.existsSync(outputDir));
            if (fs.existsSync(outputDir)) {
              try {
                const files = fs.readdirSync(outputDir);
                console.error('[TemplateGenerator] Files in uploads directory:', files.slice(-5));
              } catch (e) {
                console.error('[TemplateGenerator] Could not list uploads directory');
              }
            }
            reject(new Error(`PDF generation timeout - file not created after ${timeoutMs/1000} seconds`));
          }
        }
      }, 500);
      
      // Cleanup interval on resolve/reject (handled by resolved flag)
    });
  }

  generateClassicTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);
    
    console.log(`[TemplateGenerator] Classic template - Language: ${language}`);
    console.log(`[TemplateGenerator] Certificate Title (${language}): ${translations.certificateTitle}`);

    // Border
    doc.rect(40, 40, width - 80, height - 80)
       .lineWidth(3)
       .stroke('#1a237e');

    // Decorative top border
    doc.rect(50, 50, width - 100, 10)
       .fill('#1a237e');

    // Title - manually center
    const titleText = translations.certificateTitle;
    doc.fontSize(36).fillColor('#1a237e');
    this.safeSetFont(doc, language, 'bold');
    const titleWidth = doc.widthOfString(titleText);
    doc.text(titleText, (width - titleWidth) / 2, 120);

    // Subtitle - manually center
    const subtitleText = translations.certifies;
    doc.fontSize(16).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const subtitleWidth = doc.widthOfString(subtitleText);
    doc.text(subtitleText, (width - subtitleWidth) / 2, 200);

    // Student Name - manually center
    doc.fontSize(32).fillColor('#1a237e');
    this.safeSetFont(doc, language, 'bold');
    const nameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - nameWidth) / 2, 240);

    // Has successfully completed - manually center
    const completedText = translations.hasCompleted;
    doc.fontSize(16).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const completedWidth = doc.widthOfString(completedText);
    doc.text(completedText, (width - completedWidth) / 2, 300);

    // Course Name - manually center
    doc.fontSize(24).fillColor('#1976d2');
    this.safeSetFont(doc, language, 'bold');
    const courseWidth = doc.widthOfString(course);
    doc.text(course, (width - courseWidth) / 2, 330);

    // Institution - manually center
    const institutionText = `${translations.issuedBy} ${institution}`;
    doc.fontSize(14).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const institutionWidth = doc.widthOfString(institutionText);
    doc.text(institutionText, (width - institutionWidth) / 2, 400);

    // Date
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const dateText = `${translations.date}: ${date}`;
    doc.fontSize(12).fillColor('#757575');
    this.safeSetFont(doc, language, 'regular');
    const dateWidth = doc.widthOfString(dateText);
    doc.text(dateText, (width - dateWidth) / 2, 450);

    // Signature lines
    doc.moveTo(width / 2 - 150, height - 120)
       .lineTo(width / 2 - 50, height - 120)
       .stroke('#424242');
    
    doc.fontSize(10).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    doc.text(translations.authorizedSignature, width / 2 - 100, height - 100, {
      align: 'center',
      width: 100
    });
  }

  generateModernTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Gradient-like background effect
    doc.rect(0, 0, width, height)
       .fill('#f5f5f5');

    // Decorative circle
    doc.circle(width - 100, 100, 80)
       .fill('#e3f2fd')
       .opacity(0.5);

    // Title with underline
    doc.fontSize(32).fillColor('#1976d2');
    this.safeSetFont(doc, language, 'bold');
    doc.text(translations.certificate, 0, 100, {
      width: width,
      align: 'center'
    });

    doc.moveTo(width / 2 - 150, 145)
       .lineTo(width / 2 + 150, 145)
       .lineWidth(2)
       .stroke('#1976d2');

    // Student Name - manually center
    doc.fontSize(28).fillColor('#000000');
    this.safeSetFont(doc, language, 'bold');
    const modernNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - modernNameWidth) / 2, 180);

    // Course description - manually center
    const hasCompletedText = translations.hasCompletedShort;
    doc.fontSize(14).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const hasCompletedWidth = doc.widthOfString(hasCompletedText);
    doc.text(hasCompletedText, (width - hasCompletedWidth) / 2, 240);

    // Course Name - manually center
    doc.fontSize(22).fillColor('#1976d2');
    this.safeSetFont(doc, language, 'bold');
    const modernCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - modernCourseWidth) / 2, 270);

    // Institution badge
    doc.roundedRect(width / 2 - 120, 350, 240, 60, 10)
       .fill('#1976d2');

    doc.fontSize(12).fillColor('#ffffff');
    this.safeSetFont(doc, language, 'bold');
    doc.text(translations.issuedByLabel, width / 2, 365, {
      align: 'center',
      width: 240
    });

    doc.fontSize(18).fillColor('#ffffff');
    this.safeSetFont(doc, language, 'bold');
    const modernInstWidth = doc.widthOfString(institution);
    doc.text(institution, (width - modernInstWidth) / 2, 385);

    // Date and email
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    const modernDateText = `${translations.issuedOn} ${date}`;
    doc.fontSize(10).fillColor('#757575');
    this.safeSetFont(doc, language, 'regular');
    const modernDateWidth = doc.widthOfString(modernDateText);
    doc.text(modernDateText, (width - modernDateWidth) / 2, height - 80);
  }

  generateElegantTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);
    
    console.log(`[TemplateGenerator] Elegant template - Language: ${language}`);
    console.log(`[TemplateGenerator] Certificate (${language}): ${translations.certificate}`);
    console.log(`[TemplateGenerator] Achievement (${language}): ${translations.ofAchievement}`);

    // Elegant border
    doc.rect(50, 50, width - 100, height - 100)
       .lineWidth(2)
       .stroke('#5d4037');

    // Inner decorative border
    doc.rect(70, 70, width - 140, height - 140)
       .lineWidth(1)
       .stroke('#8d6e63');

    // Ornamental top section
    doc.fontSize(42).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'bold');
    doc.text(translations.certificate, 0, 90, {
      width: width,
      align: 'center'
    });

    doc.fontSize(18).fillColor('#6d4c41');
    this.safeSetFont(doc, language, 'regular');
    doc.text(translations.ofAchievement, 0, 145, {
      width: width,
      align: 'center'
    });

    // Decorative line
    doc.moveTo(width / 2 - 200, 180)
       .lineTo(width / 2 + 200, 180)
       .lineWidth(1)
       .stroke('#8d6e63');

    // Student Name - manually center
    doc.fontSize(30).fillColor('#3e2723');
    this.safeSetFont(doc, language, 'bold');
    const elegantNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - elegantNameWidth) / 2, 220);

    // Course text - manually center
    const elegantAwardText = translations.hasBeenAwarded;
    doc.fontSize(14).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const elegantAwardWidth = doc.widthOfString(elegantAwardText);
    doc.text(elegantAwardText, (width - elegantAwardWidth) / 2, 280);

    // Course Name - manually center
    doc.fontSize(26).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'bold');
    const elegantCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - elegantCourseWidth) / 2, 310);

    // Institution section - manually center  
    doc.fontSize(12).fillColor('#6d4c41');
    this.safeSetFont(doc, language, 'regular');
    const elegantInstWidth = doc.widthOfString(institution);
    doc.text(institution, (width - elegantInstWidth) / 2, 380);

    // Date
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.fontSize(11).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const elegantDateWidth = doc.widthOfString(date);
    doc.text(date, (width - elegantDateWidth) / 2, 420);

    // Signature area
    doc.moveTo(width / 2 - 150, height - 140)
       .lineTo(width / 2 + 150, height - 140)
       .stroke('#8d6e63');
    
    const elegantSigText = translations.authorizedSignature;
    doc.fontSize(10).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const elegantSigWidth = doc.widthOfString(elegantSigText);
    doc.text(elegantSigText, (width - elegantSigWidth) / 2, height - 120);
  }

  generateMinimalistTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Simple top border
    doc.rect(0, 0, width, 8)
       .fill('#212121');

    // Title
    const minTitleText = translations.certificateTitle;
    doc.fontSize(28).fillColor('#212121');
    this.safeSetFont(doc, language, 'bold');
    const minTitleWidth = doc.widthOfString(minTitleText);
    doc.text(minTitleText, (width - minTitleWidth) / 2, 60);

    // Student Name - manually center
    doc.fontSize(36).fillColor('#212121');
    this.safeSetFont(doc, language, 'bold');
    const minNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - minNameWidth) / 2, 150);

    // Simple line
    doc.moveTo(width / 2 - 150, 220)
       .lineTo(width / 2 + 150, 220)
       .lineWidth(1)
       .stroke('#757575');

    // Course - manually center
    doc.fontSize(20).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const minCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - minCourseWidth) / 2, 250);

    // Institution - manually center
    doc.fontSize(14).fillColor('#757575');
    this.safeSetFont(doc, language, 'regular');
    const minInstWidth = doc.widthOfString(institution);
    doc.text(institution, (width - minInstWidth) / 2, 320);

    // Date
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.fontSize(12).fillColor('#9e9e9e');
    this.safeSetFont(doc, language, 'regular');
    const minDateWidth = doc.widthOfString(date);
    doc.text(date, (width - minDateWidth) / 2, height - 100);
  }

  generateProfessionalTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Header section
    doc.rect(0, 0, width, 120)
       .fill('#1a237e');

    // Header content - Certificate title (manually centered)
    const certTitleText = translations.certificateOfAchievement;
    doc.fontSize(20).fillColor('#ffffff');
    this.safeSetFont(doc, language, 'bold');
    const certTitleWidth = doc.widthOfString(certTitleText);
    doc.text(certTitleText, (width - certTitleWidth) / 2, 55);

    const proInstText = institution;
    doc.fontSize(14).fillColor('#ffffff');
    this.safeSetFont(doc, language, 'regular');
    const proInstWidth = doc.widthOfString(proInstText);
    doc.text(proInstText, (width - proInstWidth) / 2, 85);

    // Main content area - manually center
    const proCertText = translations.thisCertifies;
    doc.fontSize(16).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const proCertWidth = doc.widthOfString(proCertText);
    doc.text(proCertText, (width - proCertWidth) / 2, 180);

    // Student Name - manually center
    doc.fontSize(34).fillColor('#1a237e');
    this.safeSetFont(doc, language, 'bold');
    const proNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - proNameWidth) / 2, 220);

    // Has completed - manually center
    const proComplText = translations.hasCompleted;
    doc.fontSize(16).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const proComplWidth = doc.widthOfString(proComplText);
    doc.text(proComplText, (width - proComplWidth) / 2, 280);

    // Course Name - manually center
    doc.fontSize(26).fillColor('#1976d2');
    this.safeSetFont(doc, language, 'bold');
    const proCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - proCourseWidth) / 2, 310);

    // Footer section
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const proDateText = `${translations.issuedOn} ${date}`;
    doc.fontSize(11).fillColor('#757575');
    this.safeSetFont(doc, language, 'regular');
    const proDateWidth = doc.widthOfString(proDateText);
    doc.text(proDateText, (width - proDateWidth) / 2, height - 150);

    if (studentEmail) {
      const proEmailText = `Email: ${studentEmail}`;
      doc.fontSize(10).fillColor('#9e9e9e');
      this.safeSetFont(doc, language, 'regular');
      const proEmailWidth = doc.widthOfString(proEmailText);
      doc.text(proEmailText, (width - proEmailWidth) / 2, height - 130);
    }

    // Signature area
    doc.moveTo(width / 2 - 150, height - 100)
       .lineTo(width / 2 + 150, height - 100)
       .stroke('#1a237e');
    
    const proSigText = translations.authorizedSignature;
    doc.fontSize(10).fillColor('#424242');
    this.safeSetFont(doc, language, 'regular');
    const proSigWidth = doc.widthOfString(proSigText);
    doc.text(proSigText, (width - proSigWidth) / 2, height - 80);
  }

  generateVintageTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Vintage parchment-like background
    doc.rect(0, 0, width, height)
       .fill('#faf8f3');

    // Ornate border with double lines
    doc.rect(60, 60, width - 120, height - 120)
       .lineWidth(4)
       .stroke('#8b6914');
    
    doc.rect(80, 80, width - 160, height - 160)
       .lineWidth(2)
       .stroke('#d4af37');

    // Decorative corner elements (simplified)
    const cornerSize = 30;
    // Top-left corner
    doc.moveTo(60, 90).lineTo(90, 60).lineWidth(3).stroke('#8b6914');
    doc.moveTo(60, 110).lineTo(110, 60).lineWidth(2).stroke('#d4af37');
    // Top-right corner
    doc.moveTo(width - 60, 90).lineTo(width - 90, 60).lineWidth(3).stroke('#8b6914');
    doc.moveTo(width - 60, 110).lineTo(width - 110, 60).lineWidth(2).stroke('#d4af37');
    // Bottom-left corner
    doc.moveTo(60, height - 90).lineTo(90, height - 60).lineWidth(3).stroke('#8b6914');
    doc.moveTo(60, height - 110).lineTo(110, height - 60).lineWidth(2).stroke('#d4af37');
    // Bottom-right corner
    doc.moveTo(width - 60, height - 90).lineTo(width - 90, height - 60).lineWidth(3).stroke('#8b6914');
    doc.moveTo(width - 60, height - 110).lineTo(width - 110, height - 60).lineWidth(2).stroke('#d4af37');

    // Ornate title
    doc.fontSize(38).fillColor('#8b6914');
    this.safeSetFont(doc, language, 'bold');
    const vintageTitleText = translations.certificateTitle;
    const vintageTitleWidth = doc.widthOfString(vintageTitleText);
    doc.text(vintageTitleText, (width - vintageTitleWidth) / 2, 130);

    // Decorative line under title
    doc.moveTo(width / 2 - 180, 180)
       .lineTo(width / 2 + 180, 180)
       .lineWidth(2)
       .stroke('#d4af37');
    
    doc.moveTo(width / 2 - 200, 185)
       .lineTo(width / 2 + 200, 185)
       .lineWidth(1)
       .stroke('#8b6914');

    // Certifies text
    doc.fontSize(15).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const vintageCertText = translations.certifies;
    const vintageCertWidth = doc.widthOfString(vintageCertText);
    doc.text(vintageCertText, (width - vintageCertWidth) / 2, 220);

    // Student Name with ornate styling
    doc.fontSize(36).fillColor('#8b6914');
    this.safeSetFont(doc, language, 'bold');
    const vintageNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - vintageNameWidth) / 2, 260);

    // Course completion text
    doc.fontSize(15).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const vintageCompletedText = translations.hasCompleted;
    const vintageCompletedWidth = doc.widthOfString(vintageCompletedText);
    doc.text(vintageCompletedText, (width - vintageCompletedWidth) / 2, 320);

    // Course Name
    doc.fontSize(26).fillColor('#8b6914');
    this.safeSetFont(doc, language, 'bold');
    const vintageCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - vintageCourseWidth) / 2, 350);

    // Institution
    doc.fontSize(13).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const vintageInstText = `${translations.issuedBy} ${institution}`;
    const vintageInstWidth = doc.widthOfString(vintageInstText);
    doc.text(vintageInstText, (width - vintageInstWidth) / 2, 420);

    // Date with vintage styling
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.fontSize(11).fillColor('#8b6914');
    this.safeSetFont(doc, language, 'regular');
    const vintageDateText = `${translations.date}: ${date}`;
    const vintageDateWidth = doc.widthOfString(vintageDateText);
    doc.text(vintageDateText, (width - vintageDateWidth) / 2, 470);

    // Ornate signature area
    doc.moveTo(width / 2 - 180, height - 140)
       .lineTo(width / 2 + 180, height - 140)
       .lineWidth(2)
       .stroke('#d4af37');
    
    doc.fontSize(9).fillColor('#5d4037');
    this.safeSetFont(doc, language, 'regular');
    const vintageSigWidth = doc.widthOfString(translations.authorizedSignature);
    doc.text(translations.authorizedSignature, (width - vintageSigWidth) / 2, height - 115);
  }

  generateContemporaryTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Modern gradient background (simulated with rectangles)
    doc.rect(0, 0, width, height / 3)
       .fill('#667eea');
    doc.rect(0, height / 3, width, height * 2 / 3)
       .fill('#f5f7fa');

    // Geometric shapes for modern look
    doc.polygon([width - 50, 0], [width, 0], [width, 100], [width - 100, 150])
       .fill('#764ba2')
       .opacity(0.3);
    
    doc.circle(50, height - 50, 60)
       .fill('#f093fb')
       .opacity(0.2);

    // Title with modern typography
    doc.fontSize(34).fillColor('#ffffff');
    this.safeSetFont(doc, language, 'bold');
    const contempTitleText = translations.certificate;
    const contempTitleWidth = doc.widthOfString(contempTitleText);
    doc.text(contempTitleText, (width - contempTitleWidth) / 2, 80);

    // Modern divider
    doc.rect(width / 2 - 100, 130, 200, 4)
       .fill('#ffffff')
       .opacity(0.8);

    // Student Name with bold modern style
    doc.fontSize(40).fillColor('#2d3748');
    this.safeSetFont(doc, language, 'bold');
    const contempNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - contempNameWidth) / 2, 200);

    // Course description
    doc.fontSize(14).fillColor('#718096');
    this.safeSetFont(doc, language, 'regular');
    const contempDescText = translations.hasCompletedShort;
    const contempDescWidth = doc.widthOfString(contempDescText);
    doc.text(contempDescText, (width - contempDescWidth) / 2, 270);

    // Course Name with accent color
    doc.fontSize(28).fillColor('#667eea');
    this.safeSetFont(doc, language, 'bold');
    const contempCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - contempCourseWidth) / 2, 300);

    // Modern card-style institution section
    doc.roundedRect(width / 2 - 140, 380, 280, 70, 15)
       .fill('#ffffff')
       .stroke('#e2e8f0')
       .lineWidth(2);

    doc.fontSize(10).fillColor('#a0aec0');
    this.safeSetFont(doc, language, 'bold');
    const contempIssuedText = translations.issuedByLabel;
    const contempIssuedWidth = doc.widthOfString(contempIssuedText);
    doc.text(contempIssuedText, (width - contempIssuedWidth) / 2, 400);

    doc.fontSize(18).fillColor('#2d3748');
    this.safeSetFont(doc, language, 'bold');
    const contempInstWidth = doc.widthOfString(institution);
    doc.text(institution, (width - contempInstWidth) / 2, 420);

    // Date with modern styling
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.fontSize(10).fillColor('#a0aec0');
    this.safeSetFont(doc, language, 'regular');
    const contempDateText = `${translations.issuedOn} ${date}`;
    const contempDateWidth = doc.widthOfString(contempDateText);
    doc.text(contempDateText, (width - contempDateWidth) / 2, height - 60);
  }

  generateLuxuryTemplate(doc, studentName, course, institution, studentEmail, language = 'en') {
    const width = doc.page.width;
    const height = doc.page.height;
    const translations = getTranslation(language);

    // Luxury dark background with gold accents
    doc.rect(0, 0, width, height)
       .fill('#1a1a1a');

    // Gold border
    doc.rect(40, 40, width - 80, height - 80)
       .lineWidth(5)
       .stroke('#d4af37');

    // Inner gold border
    doc.rect(60, 60, width - 120, height - 120)
       .lineWidth(2)
       .stroke('#ffd700');

    // Decorative gold corner flourishes
    const cornerFlourish = (x, y, size) => {
      doc.moveTo(x, y).lineTo(x + size, y).lineWidth(3).stroke('#d4af37');
      doc.moveTo(x, y).lineTo(x, y + size).lineWidth(3).stroke('#d4af37');
    };
    cornerFlourish(40, 40, 30);
    cornerFlourish(width - 40, 40, -30);
    cornerFlourish(40, height - 40, 30);
    cornerFlourish(width - 40, height - 40, -30);

    // Luxury title with gold
    doc.fontSize(42).fillColor('#d4af37');
    this.safeSetFont(doc, language, 'bold');
    const luxuryTitleText = translations.certificateOfAchievement;
    const luxuryTitleWidth = doc.widthOfString(luxuryTitleText);
    doc.text(luxuryTitleText, (width - luxuryTitleWidth) / 2, 120);

    // Elegant divider
    doc.moveTo(width / 2 - 200, 180)
       .lineTo(width / 2 + 200, 180)
       .lineWidth(3)
       .stroke('#d4af37');
    
    doc.moveTo(width / 2 - 180, 190)
       .lineTo(width / 2 + 180, 190)
       .lineWidth(1)
       .stroke('#ffd700');

    // Certifies text in elegant style
    doc.fontSize(16).fillColor('#e0e0e0');
    this.safeSetFont(doc, language, 'regular');
    const luxuryCertText = translations.thisCertifies;
    const luxuryCertWidth = doc.widthOfString(luxuryCertText);
    doc.text(luxuryCertText, (width - luxuryCertWidth) / 2, 230);

    // Student Name in luxury gold
    doc.fontSize(38).fillColor('#d4af37');
    this.safeSetFont(doc, language, 'bold');
    const luxuryNameWidth = doc.widthOfString(studentName);
    doc.text(studentName, (width - luxuryNameWidth) / 2, 270);

    // Completion text
    doc.fontSize(15).fillColor('#b0b0b0');
    this.safeSetFont(doc, language, 'regular');
    const luxuryCompletedText = translations.hasCompleted;
    const luxuryCompletedWidth = doc.widthOfString(luxuryCompletedText);
    doc.text(luxuryCompletedText, (width - luxuryCompletedWidth) / 2, 330);

    // Course Name in gold
    doc.fontSize(30).fillColor('#ffd700');
    this.safeSetFont(doc, language, 'bold');
    const luxuryCourseWidth = doc.widthOfString(course);
    doc.text(course, (width - luxuryCourseWidth) / 2, 360);

    // Institution in elegant style
    doc.fontSize(14).fillColor('#d4af37');
    this.safeSetFont(doc, language, 'bold');
    const luxuryInstText = institution;
    const luxuryInstWidth = doc.widthOfString(luxuryInstText);
    doc.text(luxuryInstText, (width - luxuryInstWidth) / 2, 420);

    // Date with luxury styling
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    doc.fontSize(12).fillColor('#a0a0a0');
    this.safeSetFont(doc, language, 'regular');
    const luxuryDateText = `${translations.issuedOn} ${date}`;
    const luxuryDateWidth = doc.widthOfString(luxuryDateText);
    doc.text(luxuryDateText, (width - luxuryDateWidth) / 2, 480);

    // Luxury signature area
    doc.moveTo(width / 2 - 200, height - 160)
       .lineTo(width / 2 + 200, height - 160)
       .lineWidth(2)
       .stroke('#d4af37');
    
    doc.fontSize(10).fillColor('#d4af37');
    this.safeSetFont(doc, language, 'regular');
    const luxurySigWidth = doc.widthOfString(translations.authorizedSignature);
    doc.text(translations.authorizedSignature, (width - luxurySigWidth) / 2, height - 135);

    // Gold seal/circle decoration
    doc.circle(width - 120, height - 120, 25)
       .lineWidth(3)
       .stroke('#d4af37');
    
    doc.circle(width - 120, height - 120, 15)
       .lineWidth(1)
       .stroke('#ffd700');
  }

  getAvailableTemplates() {
    return Object.keys(this.templates).map(key => ({
      id: key,
      name: this.templates[key]
    }));
  }
}

module.exports = new TemplateGenerator();
