const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

module.exports = {
  mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  entry: './index.web.js',
  output: {
    path: path.resolve(__dirname, 'web', 'dist'),
    filename: 'bundle.[contenthash].js',
    publicPath: '/',
    clean: true,
    // Ensure webpack outputs browser-compatible code
    environment: {
      arrowFunction: true,
      bigIntLiteral: false,
      const: true,
      destructuring: true,
      dynamicImport: false, // Disable dynamic import in output
      forOf: true,
      module: false, // Use webpack's module system, not ES modules
    },
  },
  resolve: {
    extensions: [
      '.web.js',
      '.web.jsx',
      '.web.ts',
      '.web.tsx',
      '.mjs',
      '.js',
      '.jsx',
      '.ts',
      '.tsx',
      '.json',
    ],
    extensionAlias: {
      '.js': ['.web.js', '.js', '.ts', '.tsx'],
      '.jsx': ['.web.jsx', '.jsx', '.tsx'],
    },
    alias: {
      'react-native$': 'react-native-web',
      'react-native-splash-screen$': path.resolve(
        __dirname,
        'src/utils/SplashScreen.web.js',
      ),
      'react-native-fs$': path.resolve(
        __dirname,
        'src/utils/react-native-fs.web.js',
      ),
      '@react-native-community/datetimepicker$': path.resolve(
        __dirname,
        'src/utils/DateTimePicker.web.js',
      ),
      '@react-native-google-signin/google-signin$': path.resolve(
        __dirname,
        'src/utils/GoogleSignin.web.js',
      ),
      '@react-native-firebase/app/lib/internal/web/firebaseAuth$': path.resolve(
        __dirname,
        'src/utils/firebaseAuthShim.web.js',
      ),
      '@react-native-async-storage/async-storage$': path.resolve(
        __dirname,
        'src/utils/AsyncStorage.web.js',
      ),
      'process/browser': 'process/browser.js', // Fix for xlsx ESM module
      '@': path.resolve(__dirname, 'src'),
    },
    fullySpecified: false, // Allow imports without .js extensions for ESM modules
    // Fix for ESM modules that import process/browser
    fallback: {
      'process/browser': require.resolve('process/browser.js'),
    },
  },
  module: {
    rules: [
      // Handle @react-navigation CommonJS modules FIRST
      // This ensures they're processed before the general rule
      {
        test: /\.js$/,
        include: /node_modules\/@react-navigation/,
        resolve: {
          fullySpecified: false,
        },
        type: 'javascript/auto', // Auto-detect module type (CommonJS/ESM)
        parser: {
          commonjs: true, // Enable CommonJS parsing
        },
      },
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude:
          /node_modules\/(?!(react-native|@react-native|react-native-.*|@react-native-community|@react-native-async-storage|@react-native-google-signin)\/).*/,
        resolve: {
          fullySpecified: false,
        },
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              [
                '@babel/preset-env',
                {
                  targets: { browsers: ['> 1%', 'last 2 versions'] },
                  modules: false, // Keep ES modules as-is, let webpack handle them
                },
              ],
              '@babel/preset-react',
              '@babel/preset-typescript',
            ],
            plugins: [
              'babel-plugin-react-native-web',
              ['@babel/plugin-transform-private-methods', { loose: true }],
              [
                '@babel/plugin-transform-private-property-in-object',
                { loose: true },
              ],
            ],
            cacheDirectory: true,
          },
        },
      },
      // Handle Flow types in node_modules
      {
        test: /\.js$/,
        include: /node_modules\/@react-native-community\/datetimepicker/,
        resolve: {
          fullySpecified: false,
        },
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              [
                '@babel/preset-env',
                { targets: { browsers: ['> 1%', 'last 2 versions'] } },
              ],
              '@babel/preset-react',
            ],
            plugins: ['@babel/plugin-transform-flow-strip-types'],
          },
        },
      },
      // Handle ESM modules that need .js extensions
      {
        test: /\.js$/,
        include:
          /node_modules\/(@react-native-async-storage|@react-native-google-signin)/,
        resolve: {
          fullySpecified: false,
        },
      },
      // Handle .mjs ESM modules (like xlsx)
      {
        test: /\.mjs$/,
        include: /node_modules/,
        type: 'javascript/auto',
        resolve: {
          fullySpecified: false,
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg|webp)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/images/[name].[hash][ext]',
        },
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/fonts/[name].[hash][ext]',
        },
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'web', 'index.html'),
      filename: 'index.html',
      inject: 'body',
    }),
    // Provide process polyfill for browser
    // Note: This only provides 'process' when it's referenced, not when explicitly imported
    new webpack.ProvidePlugin({
      process: 'process/browser.js',
    }),
    // Define global variables for CommonJS compatibility
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': JSON.stringify(
        process.env.NODE_ENV || 'development',
      ),
    }),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, 'web', 'dist'),
    },
    compress: true,
    port: 3000,
    hot: true,
    open: true,
    historyApiFallback: true,
  },
  devtool:
    process.env.NODE_ENV === 'production' ? 'source-map' : 'eval-source-map',
  // Suppress the getReactNativePersistence warning - it's expected on web
  stats: {
    warningsFilter: [/getReactNativePersistence/],
  },
  // Ensure webpack properly handles CommonJS modules
  optimization: {
    usedExports: true,
    sideEffects: false,
  },
};

