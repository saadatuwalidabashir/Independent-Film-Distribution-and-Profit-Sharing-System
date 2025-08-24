# Independent Film Distribution and Profit Sharing System

A comprehensive blockchain-based system for managing independent film distribution, revenue tracking, and automated profit sharing using Clarity smart contracts.

## System Overview

This system provides a complete solution for independent film distributors to:
- Automate distribution agreements and enforcement
- Track box office and streaming revenue in real-time
- Calculate and distribute profits to stakeholders automatically
- Manage international licensing and territory rights
- Monitor marketing spend and measure ROI

## Architecture

The system consists of five interconnected smart contracts:

### 1. Film Registry Contract (`film-registry.clar`)
- Manages film metadata and ownership
- Handles film registration and verification
- Tracks production costs and initial investments

### 2. Distribution Agreement Contract (`distribution-agreement.clar`)
- Creates and enforces distribution agreements
- Manages territory rights and licensing terms
- Handles agreement modifications and renewals

### 3. Revenue Tracking Contract (`revenue-tracking.clar`)
- Records box office and streaming revenue
- Tracks revenue by territory and distribution channel
- Provides real-time revenue reporting

### 4. Profit Sharing Contract (`profit-sharing.clar`)
- Calculates profit distributions based on agreements
- Automates payments to stakeholders
- Handles different profit-sharing models (percentage, waterfall, etc.)

### 5. Marketing Analytics Contract (`marketing-analytics.clar`)
- Tracks marketing spend by campaign and territory
- Calculates ROI and performance metrics
- Links marketing efforts to revenue outcomes

## Key Features

- **Automated Enforcement**: Smart contracts automatically enforce distribution terms
- **Real-time Tracking**: Live revenue and expense tracking across all territories
- **Transparent Profit Sharing**: Automated, transparent profit calculations and distributions
- **Territory Management**: Comprehensive international licensing and rights management
- **ROI Analytics**: Detailed marketing performance and return on investment tracking

## Data Types

- **Film**: Unique identifier, metadata, production costs, stakeholders
- **Agreement**: Terms, territories, revenue splits, enforcement rules
- **Revenue**: Amount, source, territory, timestamp, verification status
- **Stakeholder**: Address, role, profit percentage, payment history
- **Marketing Campaign**: Budget, territory, channels, performance metrics

## Security Features

- Multi-signature requirements for high-value transactions
- Role-based access control for different stakeholder types
- Immutable audit trail for all financial transactions
- Automated compliance checks for distribution agreements

## Getting Started

1. Deploy all five contracts in the correct order
2. Register your film using the Film Registry
3. Create distribution agreements for your territories
4. Begin tracking revenue and marketing spend
5. Automated profit sharing will commence based on your agreements

## Testing

The system includes comprehensive tests using Vitest to ensure all functionality works correctly across different scenarios and edge cases.
