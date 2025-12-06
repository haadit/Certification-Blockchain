const fs = require('fs');
const https = require('https');
const path = require('path');

const fontsDir = path.join(__dirname, 'fonts');
if (!fs.existsSync(fontsDir)) {
  fs.mkdirSync(fontsDir, { recursive: true });
}

// Using alternative CDN sources for Google Fonts
// Try multiple sources for reliability
const fonts = [
  { 
    name: 'NotoSansDevanagari-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansdevanagari/NotoSansDevanagari-Regular.ttf',
      'https://fonts.gstatic.com/s/notosansdevanagari/v25/TuGoUUFzXI5FBtUq5a8bnKIOdTwQNO_W3lJJFwN8.woff2'
    ]
  },
  { 
    name: 'NotoSansDevanagari-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansdevanagari/NotoSansDevanagari-Bold.ttf',
      'https://fonts.gstatic.com/s/notosansdevanagari/v25/TuGpUUFzXI5FBtUq5a8bnKIOdTwQNO_W3lJJFwN8.woff2'
    ]
  },
  { 
    name: 'NotoSansTamil-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanstamil/NotoSansTamil-Regular.ttf'
    ]
  },
  { 
    name: 'NotoSansTamil-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanstamil/NotoSansTamil-Bold.ttf'
    ]
  },
  { 
    name: 'NotoSansTelugu-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanstelugu/NotoSansTelugu-Regular.ttf'
    ]
  },
  { 
    name: 'NotoSansTelugu-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanstelugu/NotoSansTelugu-Bold.ttf'
    ]
  },
  { 
    name: 'NotoSansBengali-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansbengali/NotoSansBengali-Regular.ttf'
    ]
  },
  { 
    name: 'NotoSansBengali-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansbengali/NotoSansBengali-Bold.ttf'
    ]
  },
  { 
    name: 'NotoSansGujarati-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansgujarati/NotoSansGujarati-Regular.ttf'
    ]
  },
  { 
    name: 'NotoSansGujarati-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosansgujarati/NotoSansGujarati-Bold.ttf'
    ]
  },
  { 
    name: 'NotoSansKannada-Regular.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanskannada/NotoSansKannada-Regular.ttf'
    ]
  },
  { 
    name: 'NotoSansKannada-Bold.ttf', 
    urls: [
      'https://github.com/google/fonts/raw/main/ofl/notosanskannada/NotoSansKannada-Bold.ttf'
    ]
  }
];

const downloadFont = (font) => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(fontsDir, font.name);
    
    // Skip if already exists and has content (not empty)
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 0) {
        console.log(`Skipping ${font.name} (already exists, ${stats.size} bytes)`);
        resolve();
        return;
      } else {
        console.log(`Re-downloading ${font.name} (file exists but is empty)`);
        // Delete empty file
        fs.unlinkSync(filePath);
      }
    }
    
    // Try each URL in the list until one works
    const tryDownload = (urlIndex) => {
      if (urlIndex >= font.urls.length) {
        reject(new Error(`All URLs failed for ${font.name}`));
        return;
      }
      
      const url = font.urls[urlIndex];
      const file = fs.createWriteStream(filePath);
      console.log(`Downloading ${font.name} from source ${urlIndex + 1}/${font.urls.length}...`);
      
      // Add User-Agent header to avoid 403 errors
      const options = {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      };
      
      https.get(url, options, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          // Handle redirects
          file.close();
          fs.unlinkSync(filePath);
          https.get(response.headers.location, options, (redirectResponse) => {
            if (redirectResponse.statusCode !== 200) {
              // Try next URL
              tryDownload(urlIndex + 1);
              return;
            }
            redirectResponse.pipe(file);
            file.on('finish', () => {
              file.close();
              console.log(`✓ Downloaded ${font.name}`);
              resolve();
            });
          }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            // Try next URL
            tryDownload(urlIndex + 1);
          });
          return;
        }
        
        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(filePath, () => {});
          // Try next URL
          console.log(`Failed with status ${response.statusCode}, trying next URL...`);
          tryDownload(urlIndex + 1);
          return;
        }
        
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`✓ Downloaded ${font.name}`);
          resolve();
        });
      }).on('error', (err) => {
        file.close();
        fs.unlink(filePath, () => {});
        // Try next URL
        console.log(`Error: ${err.message}, trying next URL...`);
        tryDownload(urlIndex + 1);
      });
    };
    
    tryDownload(0);
  });
};

async function downloadAll() {
  console.log('Starting font downloads...');
  console.log('Fonts will be saved to:', fontsDir);
  console.log('');
  
  let successCount = 0;
  let failCount = 0;
  
  for (const font of fonts) {
    try {
      await downloadFont(font);
      successCount++;
    } catch (err) {
      console.error(`✗ ${err.message}`);
      failCount++;
    }
  }
  
  console.log('');
  console.log(`Download complete. Success: ${successCount}, Failed: ${failCount}`);
  if (failCount > 0) {
    console.log('Note: Some fonts failed to download. Please check your internet connection and try again.');
  }
}

downloadAll();

