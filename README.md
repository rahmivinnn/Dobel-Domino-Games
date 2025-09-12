# 🎮 Dobel Domino Games

A modern, interactive domino game built with React, TypeScript, and Express. Features futuristic sci-fi design with AI opponents and real-time multiplayer support.

## ✨ Features

### 🎨 Visual Design
- **Futuristic Sci-Fi Background**: Teal-green diamond panel with reddish-brown outer structure
- **Modern Domino Design**: White background, black borders, red divider lines, and red circular dots
- **Responsive Layout**: Optimized for desktop and mobile devices
- **Smooth Animations**: Card transitions and visual effects

### 🎯 Game Modes
- **Casual Mode**: Relaxed gameplay against AI opponents
- **Ranked Mode**: Competitive matches with ranking system
- **Tournament Mode**: Tournament-style gameplay with rewards
- **Training Mode**: Practice mode for beginners

### 🤖 AI Features
- **Smart AI Opponents**: Three different AI personalities (Bot Pintar, Master AI, Pro Bot)
- **Strategic Gameplay**: AI makes intelligent moves based on game state
- **Adaptive Difficulty**: AI adjusts strategy based on player skill

### 💰 Economy System
- **Coins & Gems**: Earn rewards for winning games
- **Daily Rewards**: Login bonuses and streak rewards
- **Shop System**: Purchase items and upgrades
- **Achievement System**: Unlock rewards for milestones

### 🌐 Multiplayer
- **Real-time Gameplay**: Live multiplayer matches
- **Room System**: Create and join game rooms
- **Spectator Mode**: Watch ongoing games
- **Chat System**: Communicate with other players

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/rahmivinnn/Dobel-Domino-Games.git

# Navigate to project directory
cd Dobel-Domino-Games

# Install dependencies
npm install

# Start development server
npm run dev
```

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Build client only
npm run build:client

# Build server only
npm run build:server

# Start production server
npm start

# Type checking
npm run check
```

## 🌐 Deployment

### Vercel (Recommended)

1. **Fork this repository**
2. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your forked repository
   - Vercel will auto-detect the configuration

3. **Deploy**:
   - Click "Deploy"
   - Your app will be live at `https://your-project.vercel.app`

### Manual Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

## 🎮 How to Play

### Basic Rules
1. **Objective**: Be the first player to play all your dominoes
2. **Matching**: Place dominoes by matching numbers on adjacent ends
3. **Drawing**: Draw from the boneyard if you can't play
4. **Winning**: First player to empty their hand wins

### Controls
- **Desktop**: Click and drag dominoes to place them
- **Mobile**: Tap to select, then tap placement zones
- **Keyboard**: Use arrow keys to navigate (if enabled)

### Scoring
- **Win**: +100 XP, +50-150 Coins
- **Lose**: +30 XP, +10-40 Coins (participation)
- **Draw**: +60 XP, +25-75 Coins
- **Bonus**: Gems and special rewards for achievements

## 🛠️ Technical Stack

### Frontend
- **React 18**: Modern React with hooks
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations
- **Zustand**: State management

### Backend
- **Express.js**: Web framework
- **TypeScript**: Type-safe server code
- **Socket.io**: Real-time communication
- **Drizzle ORM**: Database management

### Deployment
- **Vercel**: Hosting and deployment
- **GitHub Actions**: CI/CD pipeline
- **Node.js**: Runtime environment

## 📁 Project Structure

```
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and stores
│   │   └── main.tsx       # Entry point
│   └── index.html         # HTML template
├── server/                # Backend Express app
│   ├── api/              # API routes
│   ├── index.ts          # Server entry point
│   └── vite.ts           # Vite integration
├── shared/               # Shared types and schemas
├── .github/workflows/    # CI/CD configuration
├── vercel.json          # Vercel deployment config
└── package.json         # Dependencies and scripts
```

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Design Inspiration**: Modern domino game aesthetics
- **AI Logic**: Strategic gameplay algorithms
- **Community**: Feedback and suggestions from players

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/rahmivinnn/Dobel-Domino-Games/issues)
- **Discussions**: [GitHub Discussions](https://github.com/rahmivinnn/Dobel-Domino-Games/discussions)
- **Email**: [Your Email]

---

**Made with ❤️ by [Your Name]**

**Live Demo**: [https://dobel-domino-games.vercel.app](https://dobel-domino-games.vercel.app)