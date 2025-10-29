{ pkgs, ... }: {
  channel = "stable-24.05";

  # Add packages here that your project needs
  packages = [
    pkgs.nodejs_20 # Use a specific version of Node.js
  ];

  # Add environment variables here
  env = {
    VITE_FIREBASE_API_KEY = "AIzaSyD0gMmIRyv6XAde3__HuBrDZocrO8MA2ZA";
    # This authDomain MUST match the preview URL for Firebase Auth to work.
    VITE_FIREBASE_AUTH_DOMAIN = "walveefb-74609993-8b324.firebaseapp.com";
    VITE_FIREBASE_PROJECT_ID = "walveefb-74609993-8b324";
    VITE_FIREBASE_STORAGE_BUCKET = "walveefb-74609993-8b324.firebasestorage.app";
    VITE_FIREBASE_MESSAGING_SENDER_ID = "534169512649";
    VITE_FIREBASE_APP_ID = "1:534169512649:web:ba93c097937da70a1a3b18";
    VITE_GOOGLE_MAPS_API_KEY = "AIzaSyBYLf9H7ZYfGU5fZa2Fr6XfA9ZkBJHTb4";
  };

  idx = {
    extensions = [
      # Adds the ESLint extension for code linting
      "dbaeumer.vscode-eslint"
    ];

    workspace = {
      # Runs when your workspace is first created
      onCreate = {
        npm-install = "npm install";
      };
      # Runs when you start or restart your workspace
      onStart = {
        # Starts the development server
        dev-server = "npm run dev";
      };
    };

    previews = {
      enable = true;
      previews = {
        web = {
          command = ["npm" "run" "dev" "--" "--port" "$PORT"];
          manager = "web";
        };
      };
    };
  };
}
