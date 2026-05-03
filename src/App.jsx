import { createAppKit } from "@reown/appkit/react";
import { Ethers5Adapter } from "@reown/appkit-adapter-ethers5";
import { bsc } from "@reown/appkit/networks";
import MyContract from './components/MyContract';
// 1. Get projectId
const projectId = "45ba31663ba4880e25f591bde60a0b0a";

// 2. Create a metadata object - optional
const metadata = {
  name: "Smart Recovery AFC",
  description: "Deposit SmartRecovery AFC",
  url: "https://dapps.smartrecovery.vip", // origin must match your domain & subdomain
  icons: ["https://dapps.smartrecovery.vip"],
};

// 3. Create the AppKit instance
createAppKit({
  adapters: [new Ethers5Adapter()],
  metadata: metadata,
  networks: [bsc],
  projectId,
  features: {
    analytics: true, // Optional - defaults to your Cloud configuration
  },
});

export default function App() {
  return <MyContract />; //make sure you have configured the <appkit-button> inside
}