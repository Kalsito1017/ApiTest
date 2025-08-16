// Load environment variables from .env file
require('dotenv').config();

// Import Express framework
const express = require('express');

// Import ethers.js for Ethereum interaction
const { ethers } = require('ethers');

// Initialize Express app
const app = express();
const port = 3000; // Port to run the server

// Connect to Ethereum using RPC URL from environment variables
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

// Create wallet instance using private key from environment variables
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// Contract addresses (replace with your deployed contract addresses)
const dETHAddress = "dETH deployed address";
const sETHAddress = "sETH deployed address";
const dashboardAddress = "dashboard deployed address";

// Import compiled contract ABIs
const dETHABI = require('./out/dETH.sol/DepositETH.json').abi;
const sETHABI = require('./out/sETH.sol/StakedETH.json').abi;
const dashboardABI = require('./out/StakingDashboard.sol/StakingDashboard.json').abi;

// Create contract instances connected to wallet
const dETHContract = new ethers.Contract(dETHAddress, dETHABI, wallet);
const sETHContract = new ethers.Contract(sETHAddress, sETHABI, wallet);
const dashboardContract = new ethers.Contract(dashboardAddress, dashboardABI, wallet);

// Endpoint: Get dETH total supply
app.get('/deth-total-supply', async (req, res) => {
    try {
        // Call totalSupply() on dETH contract
        const totalSupply = await dETHContract.totalSupply();
        console.log("dETH total supply:", totalSupply.toString());
        // Respond with total supply as JSON
        res.json({ totalSupply: totalSupply.toString() });
    } catch (err) {
        // Handle errors
        console.error(err);
        res.status(500).send("Error fetching dETH total supply");
    }
});

// Endpoint: Get sETH total supply
app.get('/seth-total-supply', async (req, res) => {
    try {
        // Call totalSupply() on sETH contract
        const totalSupply = await sETHContract.totalSupply();
        console.log("sETH total supply:", totalSupply.toString());
        // Respond with total supply as JSON
        res.json({ totalSupply: totalSupply.toString() });
    } catch (err) {
        // Handle errors
        console.error(err);
        res.status(500).send("Error fetching sETH total supply");
    }
});

// Endpoint: Fetch leaderboard from Dashboard contract
app.get('/leaderboard', async (req, res) => {
    try {
        const count = 10; // Number of top stakers to fetch
        // Call getLeaderboard(count) on dashboard contract
        const [stakerAddresses, stakedAmounts, percentageOfTotal] =
            await dashboardContract.getLeaderboard(count);

        let leaderboard = [];

        if (stakerAddresses.length === 0) {
            // No stakers yet
            leaderboard = "No stakers yet";
        } else {
            // Map arrays to structured JSON objects
            leaderboard = stakerAddresses.map((addr, i) => ({
                address: addr,
                stakedAmount: stakedAmounts[i].toString(),
                percentageOfTotal: percentageOfTotal[i].toString()
            }));
        }

        console.log("Leaderboard:", leaderboard);
        // Respond with leaderboard as JSON
        res.json({ leaderboard });
    } catch (err) {
        // Handle errors
        console.error(err);
        res.status(500).send("Error fetching leaderboard");
    }
});

// Root route — shows API info (HTML response)
app.get('/', (req, res) => {
    res.send(`
        <h2>ApiTest API is running!</h2>
        <p>Available endpoints:</p>
        <ul>
            <li>/deth-total-supply</li>
            <li>/seth-total-supply</li>
            <li>/leaderboard</li>      
        </ul>
    `);
});

// GET endpoint: Fetch dETH balance of any Ethereum address
app.get('/balance/:address', async (req, res) => {
    try {
        const user = req.params.address;

        // Validate Ethereum address format
        if (!ethers.isAddress(user)) {
            return res.status(400).send("Invalid Ethereum address");
        }

        // Call balanceOf(user) on dETH contract
        const balance = await dETHContract.balanceOf(user);
        // Respond with address and balance as JSON
        res.json({ address: user, balance: balance.toString() });
    } catch (err) {
        // Handle errors
        console.error(err);
        res.status(500).send("Error fetching user balance");
    }
});

// Start the Express server
app.listen(port, () => {
    console.log(`KaloqnApitest API running on http://localhost:${port}`);
});
