const express = require('express');
const cors = require('cors');
const fs = require('fs');
const csv = require('csv-parser');
const multer = require('multer');
const path = require('path');
const { MLService, DCAs } = require('./mlService');
const caseDB = require('./models/caseModel');

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

const mlService = new MLService();

// SLA Monitoring (runs every minute)
setInterval(() => {
    const breaches = caseDB.checkSLABreaches();
    if (breaches.length > 0) {
        console.log(`⚠️  SLA Breaches detected: ${breaches.length} cases`);
    }
}, 60000);

// Helper to calculate days overdue
const calculateDaysOverdue = (dueDateStr) => {
    const due = new Date(dueDateStr);
    const now = new Date('2023-12-01');
    const diffTime = Math.abs(now - due);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// --- RPA & INGESTION API ---

app.post('/api/trigger-rpa-ingestion', (req, res) => {
    const results = [];
    console.log("🤖 RPA Bot Started: Scanning for Billing Files...");

    fs.createReadStream('billing_data.csv')
        .pipe(csv())
        .on('data', (data) => {
            const daysOverdue = calculateDaysOverdue(data.DueDate);

            const rawData = {
                invoiceId: data.InvoiceID,
                customer: data.CustomerName,
                amount: parseFloat(data.Amount),
                dueDate: data.DueDate,
                daysOverdue: daysOverdue,
                historyScore: parseInt(data.HistoryScore),
                region: data.Region,
                segment: data.CustomerSegment,
            };

            // Step 1: Case Creation
            if (daysOverdue > 30) {
                // Step 2: AI Prioritization
                const prediction = mlService.predictPriority(rawData);

                // Step 3: Auto-Allocation
                const recommendedDCA = mlService.recommendDCA(rawData, prediction.priority);

                // Step 4: Recovery Prediction
                const recoveryPrediction = mlService.predictRecoveryProbability(
                    rawData,
                    prediction.priority,
                    recommendedDCA?.id
                );

                const caseData = {
                    ...rawData,
                    priority: prediction.priority,
                    riskScore: prediction.riskScore,
                    confidence: prediction.confidence,
                    assignedTo: recommendedDCA?.id,
                    assignedToName: recommendedDCA?.name,
                    allocationReason: recommendedDCA?.reasoning,
                    recoveryProbability: recoveryPrediction.probability,
                    expectedDays: recoveryPrediction.expectedDays,
                    expectedAmount: recoveryPrediction.expectedAmount,
                    status: 'ASSIGNED'
                };

                const createdCase = caseDB.createCase(caseData);

                // Step 5: Create SLA Timers
                const slaHours = prediction.priority === 'High' ? 24 : 48;
                caseDB.createSLATimer(createdCase.caseId, 'FIRST_CONTACT', slaHours);

                results.push(createdCase);
            }
        })
        .on('end', () => {
            console.log(`✅ RPA Process Complete: processed ${results.length} cases.`);
            res.json({
                success: true,
                message: 'RPA Ingestion & AI Processing Complete',
                processedCount: results.length,
                cases: results
            });
        });
});

// --- FILE UPLOAD API ---

app.post('/api/upload-billing-data', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const results = [];
    console.log(`📁 Processing uploaded file: ${req.file.originalname}`);

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => {
            const daysOverdue = calculateDaysOverdue(data.DueDate);

            const rawData = {
                invoiceId: data.InvoiceID,
                customer: data.CustomerName,
                amount: parseFloat(data.Amount),
                dueDate: data.DueDate,
                daysOverdue: daysOverdue,
                historyScore: parseInt(data.HistoryScore),
                region: data.Region,
                segment: data.CustomerSegment,
            };

            if (daysOverdue > 30) {
                const prediction = mlService.predictPriority(rawData);
                const recommendedDCA = mlService.recommendDCA(rawData, prediction.priority);
                const recoveryPrediction = mlService.predictRecoveryProbability(
                    rawData,
                    prediction.priority,
                    recommendedDCA?.id
                );

                const caseData = {
                    ...rawData,
                    priority: prediction.priority,
                    riskScore: prediction.riskScore,
                    confidence: prediction.confidence,
                    assignedTo: recommendedDCA?.id,
                    assignedToName: recommendedDCA?.name,
                    allocationReason: recommendedDCA?.reasoning,
                    recoveryProbability: recoveryPrediction.probability,
                    expectedDays: recoveryPrediction.expectedDays,
                    expectedAmount: recoveryPrediction.expectedAmount,
                    status: 'ASSIGNED'
                };

                const createdCase = caseDB.createCase(caseData);
                const slaHours = prediction.priority === 'High' ? 24 : 48;
                caseDB.createSLATimer(createdCase.caseId, 'FIRST_CONTACT', slaHours);

                results.push(createdCase);
            }
        })
        .on('end', () => {
            // Delete uploaded file after processing
            fs.unlinkSync(req.file.path);

            console.log(`✅ File Upload Complete: processed ${results.length} cases.`);
            res.json({
                success: true,
                message: 'File Upload & AI Processing Complete',
                processedCount: results.length,
                cases: results
            });
        })
        .on('error', (error) => {
            console.error('Error processing file:', error);
            res.status(500).json({ error: 'Failed to process file' });
        });
});

// --- CASE MANAGEMENT APIs ---

app.get('/api/cases', (req, res) => {
    const { status, priority, dca } = req.query;
    let cases = caseDB.getAllCases();

    if (status) cases = cases.filter(c => c.status === status);
    if (priority) cases = cases.filter(c => c.priority === priority);
    if (dca) cases = cases.filter(c => c.assignedTo === dca);

    res.json(cases);
});

app.get('/api/cases/:caseId', (req, res) => {
    const caseData = caseDB.getCaseById(req.params.caseId);
    if (!caseData) {
        return res.status(404).json({ error: 'Case not found' });
    }
    res.json(caseData);
});

app.put('/api/cases/:caseId', (req, res) => {
    const { status, notes, updatedBy, contactAttempt } = req.body;

    const updates = {};
    if (status) updates.status = status;
    if (notes) updates.notes = notes;
    if (contactAttempt) updates.lastContactAttempt = new Date().toISOString();

    const updatedCase = caseDB.updateCase(req.params.caseId, updates, updatedBy || 'DCA_AGENT');

    if (!updatedCase) {
        return res.status(404).json({ error: 'Case not found' });
    }

    // Complete SLA if first contact made
    if (status === 'IN_PROGRESS') {
        caseDB.completeSLA(req.params.caseId, 'FIRST_CONTACT');
    }

    res.json(updatedCase);
});

app.post('/api/cases/:caseId/close', (req, res) => {
    const { recoveredAmount, closureReason, updatedBy } = req.body;

    const updates = {
        status: 'CLOSED',
        closedAt: new Date().toISOString(),
        recoveredAmount: recoveredAmount || 0,
        closureReason
    };

    const updatedCase = caseDB.updateCase(req.params.caseId, updates, updatedBy || 'DCA_AGENT');

    if (updatedCase) {
        // Log feedback for ML model
        mlService.updateModelWithFeedback(req.params.caseId, recoveredAmount > 0 ? 'RECOVERED' : 'UNRECOVERED');
    }

    res.json(updatedCase);
});

// Delete case
app.delete('/api/cases/:caseId', (req, res) => {
    const { deletedBy } = req.body;

    const deletedCase = caseDB.deleteCase(req.params.caseId, deletedBy || 'ADMIN');

    if (!deletedCase) {
        return res.status(404).json({ error: 'Case not found' });
    }

    res.json({
        success: true,
        message: 'Case deleted successfully',
        deletedCase
    });
});

// --- DCA PORTAL APIs ---

app.get('/api/dca/:dcaId/worklist', (req, res) => {
    const cases = caseDB.getCasesByDCA(req.params.dcaId);
    const activeCases = cases.filter(c => c.status !== 'CLOSED');

    res.json({
        dcaId: req.params.dcaId,
        totalCases: activeCases.length,
        highPriority: activeCases.filter(c => c.priority === 'High').length,
        cases: activeCases
    });
});

// --- ANALYTICS & DASHBOARD APIs ---

app.get('/api/metrics', (req, res) => {
    const cases = caseDB.getAllCases();

    if (cases.length === 0) {
        return res.json({
            totalOverdue: 0,
            casesOpen: 0,
            recoveryRate: 0,
            avgDaysToRecover: 0,
            slaBreaches: 0
        });
    }

    const totalOverdue = cases.reduce((sum, c) => sum + c.amount, 0);
    const closedCases = cases.filter(c => c.status === 'CLOSED');
    const recoveredCases = closedCases.filter(c => c.recoveredAmount > 0);
    const totalRecovered = recoveredCases.reduce((sum, c) => sum + c.recoveredAmount, 0);

    const recoveryRate = closedCases.length > 0
        ? (recoveredCases.length / closedCases.length) * 100
        : 0;

    const slaBreaches = caseDB.slaTimers.filter(t => t.breached).length;

    res.json({
        totalOverdue,
        casesOpen: cases.filter(c => c.status !== 'CLOSED').length,
        recoveryRate: parseFloat(recoveryRate.toFixed(1)),
        avgDaysToRecover: 45,
        slaBreaches,
        totalRecovered,
        highPriorityCount: cases.filter(c => c.priority === 'High').length
    });
});

app.get('/api/dcas', (req, res) => {
    const dcaStats = DCAs.map(dca => {
        const dcaCases = caseDB.getCasesByDCA(dca.id);
        const closedCases = dcaCases.filter(c => c.status === 'CLOSED');
        const recovered = closedCases.reduce((sum, c) => sum + (c.recoveredAmount || 0), 0);

        return {
            ...dca,
            activeCases: dcaCases.filter(c => c.status !== 'CLOSED').length,
            totalAssigned: dcaCases.length,
            totalRecovered: recovered,
            recoveryRate: closedCases.length > 0 ? ((closedCases.filter(c => c.recoveredAmount > 0).length / closedCases.length) * 100).toFixed(1) : 0
        };
    });

    res.json(dcaStats);
});

// --- AUDIT TRAIL API ---

app.get('/api/audit', (req, res) => {
    const { caseId } = req.query;
    const logs = caseDB.getAuditLog(caseId);
    res.json(logs);
});

// --- SLA MONITORING API ---

app.get('/api/sla/status', (req, res) => {
    const timers = caseDB.slaTimers;
    const active = timers.filter(t => t.status === 'ACTIVE');
    const breached = timers.filter(t => t.breached);
    const completed = timers.filter(t => t.status === 'COMPLETED');

    res.json({
        total: timers.length,
        active: active.length,
        breached: breached.length,
        completed: completed.length,
        breaches: breached
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Endpoints available:`);
    console.log(`   - POST /api/trigger-rpa-ingestion`);
    console.log(`   - GET  /api/cases`);
    console.log(`   - GET  /api/dca/:dcaId/worklist`);
    console.log(`   - GET  /api/metrics`);
    console.log(`   - GET  /api/audit`);
});
