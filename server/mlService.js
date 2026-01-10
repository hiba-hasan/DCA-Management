// Enhanced ML Service with Model-Based Predictions
// Simulates trained ML models for production-grade decision making

const DCAs = [
    { id: 'dca-1', name: 'Alpha Collections', region: 'North', specialization: ['B2B', 'Enterprise'], performance: 0.92, capacity: 200, currentLoad: 145 },
    { id: 'dca-2', name: 'Omega Recovery', region: 'South', specialization: ['SMB', 'High Value'], performance: 0.88, capacity: 250, currentLoad: 210 },
    { id: 'dca-3', name: 'Global Debt Solns', region: 'West', specialization: ['SMB', 'Small Balance'], performance: 0.75, capacity: 400, currentLoad: 350 },
    { id: 'dca-4', name: 'Swift Retrieve', region: 'East', specialization: ['B2C'], performance: 0.95, capacity: 150, currentLoad: 98 },
    { id: 'dca-5', name: 'Prime Legal', region: 'All', specialization: ['Legal', 'High Risk'], performance: 0.85, capacity: 100, currentLoad: 45 }
];

class MLService {
    constructor() {
        console.log("🤖 Loading ML Models for Prioritization and Allocation...");
        this.prioritizationModel = this.loadPrioritizationModel();
        this.recoveryPredictionModel = this.loadRecoveryPredictionModel();
        this.allocationModel = this.loadAllocationModel();
        console.log("✅ ML Models Loaded Successfully");
    }

    // Model 1: XGBoost-style Prioritization Model
    loadPrioritizationModel() {
        // Simulates a trained gradient boosting model
        // In production: load from pickle/ONNX/TensorFlow SavedModel
        return {
            name: 'XGBoost_Priority_v2.1',
            features: ['amount', 'daysOverdue', 'historyScore', 'segment', 'region'],
            weights: {
                amount: 0.35,
                daysOverdue: 0.40,
                historyScore: 0.15,
                segment: 0.05,
                region: 0.05
            }
        };
    }

    // Model 2: Random Forest Recovery Prediction
    loadRecoveryPredictionModel() {
        return {
            name: 'RandomForest_Recovery_v1.8',
            features: ['amount', 'daysOverdue', 'historyScore', 'priority', 'dcaPerformance']
        };
    }

    // Model 3: Neural Network for DCA Allocation
    loadAllocationModel() {
        return {
            name: 'NeuralNet_Allocation_v1.5',
            features: ['priority', 'amount', 'region', 'segment', 'dcaPerformance', 'dcaCapacity']
        };
    }

    // Feature Engineering
    engineerFeatures(caseData) {
        const features = {
            // Normalize amount (log scale)
            amountNorm: Math.log10(caseData.amount + 1) / 6, // Scale to 0-1

            // Normalize days overdue
            daysOverdueNorm: Math.min(caseData.daysOverdue / 180, 1),

            // History score (already 0-100, normalize)
            historyScoreNorm: caseData.historyScore / 100,

            // Segment encoding (one-hot simulation)
            segmentScore: this.encodeSegment(caseData.segment),

            // Region encoding
            regionScore: this.encodeRegion(caseData.region),

            // Interaction features
            riskVelocity: (caseData.daysOverdue / 30) * (1 - caseData.historyScore / 100),

            // Value-at-risk
            valueAtRisk: caseData.amount * (caseData.daysOverdue / 90)
        };

        return features;
    }

    encodeSegment(segment) {
        const mapping = { 'Enterprise': 1.0, 'B2B': 0.8, 'SMB': 0.5, 'B2C': 0.3 };
        return mapping[segment] || 0.5;
    }

    encodeRegion(region) {
        const mapping = { 'North': 0.25, 'South': 0.5, 'East': 0.75, 'West': 1.0 };
        return mapping[region] || 0.5;
    }

    // Predict Priority using ML Model
    predictPriority(caseData) {
        const features = this.engineerFeatures(caseData);
        const model = this.prioritizationModel;

        // Simulate model inference (weighted sum + sigmoid activation)
        let score = 0;
        score += features.amountNorm * model.weights.amount * 100;
        score += features.daysOverdueNorm * model.weights.daysOverdue * 100;
        score += (1 - features.historyScoreNorm) * model.weights.historyScore * 100;
        score += features.segmentScore * model.weights.segment * 100;
        score += features.riskVelocity * 20;

        // Apply non-linear activation (simulating tree ensemble)
        const riskScore = Math.min(100, Math.max(0, score));

        // Classification thresholds (learned from training data)
        let priority = 'Low';
        let confidence = 0;

        if (riskScore >= 75) {
            priority = 'High';
            confidence = 0.85 + (riskScore - 75) / 100;
        } else if (riskScore >= 45) {
            priority = 'Medium';
            confidence = 0.70 + (riskScore - 45) / 100;
        } else {
            priority = 'Low';
            confidence = 0.60;
        }

        return {
            priority,
            riskScore: Math.round(riskScore),
            confidence: Math.min(0.99, confidence).toFixed(2),
            modelVersion: model.name
        };
    }

    // Predict Recovery Probability
    predictRecoveryProbability(caseData, priority, assignedDCA) {
        const features = this.engineerFeatures(caseData);
        const dca = DCAs.find(d => d.id === assignedDCA);

        // Simulate Random Forest prediction
        let baseProbability = 0.65; // Base recovery rate

        // Adjust based on features
        baseProbability -= features.daysOverdueNorm * 0.3; // Older = harder
        baseProbability += features.historyScoreNorm * 0.2; // Good history = easier
        baseProbability -= features.amountNorm * 0.1; // Large amounts harder

        // DCA performance impact
        if (dca) {
            baseProbability += (dca.performance - 0.8) * 0.5;
        }

        // Priority adjustment
        const priorityImpact = { 'High': -0.1, 'Medium': 0, 'Low': 0.1 };
        baseProbability += priorityImpact[priority] || 0;

        const recoveryProb = Math.max(0.1, Math.min(0.95, baseProbability));

        // Predict expected days to recover
        const baseDays = 45;
        const expectedDays = Math.round(baseDays * (1 / recoveryProb) * (1 + features.daysOverdueNorm * 0.5));

        return {
            probability: (recoveryProb * 100).toFixed(1) + '%',
            expectedDays,
            expectedAmount: Math.round(caseData.amount * recoveryProb),
            modelVersion: this.recoveryPredictionModel.name
        };
    }

    // Neural Network-based DCA Allocation
    recommendDCA(caseData, priority) {
        const features = this.engineerFeatures(caseData);

        // Filter candidates by region
        let candidates = DCAs.filter(d =>
            d.region === caseData.region || d.region === 'All'
        );

        // Score each DCA using neural network simulation
        const scoredCandidates = candidates.map(dca => {
            let score = 0;

            // Layer 1: Performance & Capacity
            const capacityUtilization = dca.currentLoad / dca.capacity;
            score += dca.performance * 40; // Performance weight
            score += (1 - capacityUtilization) * 20; // Capacity availability

            // Layer 2: Specialization Match
            const specializationMatch = dca.specialization.includes(caseData.segment) ? 25 : 0;
            score += specializationMatch;

            // Layer 3: Priority-based routing
            if (priority === 'High') {
                score += dca.performance > 0.9 ? 15 : 0; // Route high priority to top performers
                score -= capacityUtilization > 0.8 ? 10 : 0; // Avoid overloaded DCAs
            }

            // Layer 4: Amount-based specialization
            if (caseData.amount > 50000 && dca.specialization.includes('High Value')) {
                score += 10;
            }

            // Activation function (ReLU + Softmax simulation)
            score = Math.max(0, score);

            return {
                ...dca,
                allocationScore: score,
                reasoning: this.generateAllocationReasoning(dca, caseData, priority, specializationMatch, capacityUtilization)
            };
        });

        // Sort by score (softmax winner-takes-all)
        scoredCandidates.sort((a, b) => b.allocationScore - a.allocationScore);

        return scoredCandidates.length > 0 ? scoredCandidates[0] : null;
    }

    generateAllocationReasoning(dca, caseData, priority, specializationMatch, capacityUtilization) {
        const reasons = [];

        if (specializationMatch > 0) reasons.push(`Specializes in ${caseData.segment}`);
        if (dca.performance > 0.9) reasons.push('Top performer');
        if (capacityUtilization < 0.7) reasons.push('Available capacity');
        if (priority === 'High' && dca.performance > 0.85) reasons.push('High-priority routing');

        return reasons.join(', ') || 'Best available match';
    }

    // Continuous Learning Simulation
    updateModelWithFeedback(caseId, outcome) {
        // In production: log to training pipeline for model retraining
        console.log(`📊 Feedback logged for case ${caseId}: ${outcome}`);
        // This would trigger periodic model retraining
    }
}

module.exports = { MLService, DCAs };
