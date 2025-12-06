# 📜 CertChain - Blockchain-Based Academic Certificate Verification System

A comprehensive blockchain-powered platform for issuing, verifying, and storing academic certificates with complete transparency and security.

## 🚀 Features

- **Immutable Certificate Storage**: Certificates stored on blockchain cannot be altered or faked
- **Instant Verification**: Verify certificate authenticity in seconds with QR codes
- **Multi-Role Support**: Separate portals for institutions, students, and employers
- **IPFS Integration**: Decentralized file storage for certificate PDFs
- **Real-time Status**: Track certificate validity and revocation status
- **QR Code Generation**: Easy sharing and verification via QR codes
- **Responsive Design**: Modern UI built with Material-UI

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend       │    │ Smart Contract  │
│   (React.js)    │◄──►│   (Express.js)   │◄──►│   (Solidity)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   MetaMask      │    │   Supabase      │    │   Ethereum      │
│   Wallet        │    │   Database      │    │   Sepolia       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │      IPFS       │
                       │   (Pinata)      │
                       └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **Material-UI** - Component library
- **Ethers.js** - Blockchain interaction
- **React Router** - Navigation
- **Axios** - API calls

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Supabase** - Database and authentication
- **Ethers.js** - Blockchain interaction
- **Multer** - File upload handling
- **QRCode** - QR code generation

### Blockchain
- **Solidity** - Smart contract language
- **Hardhat** - Development framework
- **Ethereum Sepolia** - Blockchain testnet
- **IPFS/Pinata** - Decentralized storage

## 📁 Project Structure

```
certchain/
├── frontend/                 # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
│   └── package.json
├── backend/                 # Express.js backend
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── utils/            # Utility functions
│   ├── uploads/          # File upload directory
│   └── server.js         # Main server file
├── smart-contract/        # Solidity smart contracts
│   ├── contracts/        # Smart contract files
│   ├── scripts/         # Deployment scripts
│   ├── test/           # Contract tests
│   └── hardhat.config.js
├── docs/                # Documentation
│   └── supabase-schema.sql
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask wallet
- Supabase account
- Pinata account (for IPFS)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd certchain
```

### 2. Set Up Smart Contract

```bash
cd smart-contract
npm install
npm run compile
npm run test
```

### 3. Set Up Backend

```bash
cd ../backend
npm install
cp env.example .env
# Configure your .env file with:
# - Supabase credentials
# - Pinata API keys
# - Blockchain RPC URL (Sepolia)
# - Private key for contract deployment
```

### 4. Set Up Frontend

```bash
cd ../frontend
npm install
# Create .env file with:
# REACT_APP_API_URL=http://localhost:3001/api
```

### 5. Database Setup

1. Create a new Supabase project
2. Run the SQL schema from `docs/supabase-schema.sql`
3. Update backend `.env` with Supabase credentials

### 6. Deploy Smart Contract

```bash
cd smart-contract
npm run deploy:sepolia  # For Sepolia testnet
# or
npm run deploy:mainnet # For Ethereum mainnet
```

### 7. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=3001
PRIVATE_KEY=your_private_key_here
RPC_URL=https://sepolia.infura.io/v3/your_infura_key
CONTRACT_ADDRESS=deployed_contract_address
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:3001/api
```

## 📱 Usage

### For Institutions

1. **Register**: Create an institution account
2. **Get Authorized**: Wait for admin approval
3. **Issue Certificates**: Upload PDFs and issue blockchain certificates
4. **Manage**: View issued certificates and revoke if needed

### For Students

1. **Search**: Enter your email to find certificates
2. **View**: Access certificate PDFs
3. **Share**: Generate QR codes or share verification links
4. **Verify**: Check certificate status anytime

### For Employers

1. **Verify**: Enter certificate ID or scan QR code
2. **Review**: Check certificate details and blockchain proof
3. **Validate**: Confirm authenticity and current status

## 🔐 Security Features

- **Blockchain Immutability**: Certificates cannot be altered once issued
- **Cryptographic Signatures**: Each certificate is cryptographically signed
- **Access Control**: Only authorized institutions can issue certificates
- **Revocation Support**: Institutions can revoke certificates if needed
- **Audit Trail**: Complete verification history maintained

## 🧪 Testing

### Smart Contract Tests
```bash
cd smart-contract
npm test
```

### Backend API Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Quick Deploy (Recommended - Render Free Tier)

**Deploy both frontend and backend on Render (free platform):**

1. **See deployment guides:**
   - [Quick Start Guide](./QUICK_DEPLOY.md) - 5 minute setup
   - [Full Deployment Guide](./DEPLOYMENT.md) - Detailed instructions
   - [Environment Variables Setup](./RENDER_ENV_SETUP.md) - All required variables

2. **Quick Steps:**
   - Push code to GitHub
   - Create backend service on Render
   - Create frontend static site on Render
   - Add environment variables
   - Deploy!

3. **Your app will be live at:**
   - Frontend: `https://your-frontend.onrender.com`
   - Backend: `https://your-backend.onrender.com`

**For detailed instructions, see [README_DEPLOYMENT.md](./README_DEPLOYMENT.md)**

### Alternative Platforms

**Frontend (Vercel/Netlify)**
1. Connect GitHub repository
2. Set `REACT_APP_API_URL` environment variable
3. Deploy automatically on push

**Backend (Railway/Render)**
1. Connect GitHub repository
2. Set all environment variables
3. Deploy with auto-scaling

**Smart Contract (Ethereum Sepolia)**
1. Configure network settings
2. Deploy using Hardhat
3. Verify on Etherscan

## 📊 API Documentation

### Certificate Endpoints

- `POST /api/certificates/issue` - Issue new certificate
- `GET /api/certificates/:certId` - Get certificate details
- `POST /api/certificates/:certId/revoke` - Revoke certificate
- `GET /api/certificates/student/:email` - Get student certificates

### Verification Endpoints

- `GET /api/verify/:certId` - Verify certificate
- `GET /api/verify/:certId/qr` - Generate QR code
- `POST /api/verify/bulk` - Bulk verify certificates
- `GET /api/verify/stats/overview` - Get verification statistics

### Institution Endpoints

- `POST /api/institutions/register` - Register institution
- `POST /api/institutions/:id/authorize` - Authorize institution
- `GET /api/institutions` - List institutions
- `GET /api/institutions/address/:address` - Get institution by address

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Contact the development team

## 🔮 Future Enhancements

- **NFT Certificates**: Soulbound token implementation
- **Cross-chain Support**: Multi-blockchain verification
- **AI Integration**: Automated fraud detection
- **Mobile App**: React Native mobile application
- **Advanced Analytics**: Detailed reporting dashboard
- **Integration APIs**: Third-party system integration

---

**Built with ❤️ using blockchain technology for a more transparent and trustworthy education system.**
