// In-memory database simulation
// In production, this would be MongoDB/PostgreSQL

class CaseDatabase {
    constructor() {
        this.cases = [];
        this.auditLog = [];
        this.slaTimers = [];
        this.nextCaseId = 1;
    }

    createCase(caseData) {
        const caseId = `CS-${new Date().getFullYear()}-${String(this.nextCaseId++).padStart(4, '0')}`;
        const newCase = {
            caseId,
            ...caseData,
            status: 'NEW',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            history: []
        };

        this.cases.push(newCase);
        this.logAudit('CASE_CREATED', caseId, 'SYSTEM', { caseData });

        return newCase;
    }

    updateCase(caseId, updates, updatedBy = 'SYSTEM') {
        const caseIndex = this.cases.findIndex(c => c.caseId === caseId);
        if (caseIndex === -1) return null;

        const oldCase = { ...this.cases[caseIndex] };
        this.cases[caseIndex] = {
            ...this.cases[caseIndex],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        // Add to history
        this.cases[caseIndex].history.push({
            timestamp: new Date().toISOString(),
            updatedBy,
            changes: updates,
            previousState: oldCase.status
        });

        this.logAudit('CASE_UPDATED', caseId, updatedBy, { updates });

        return this.cases[caseIndex];
    }

    getCaseById(caseId) {
        return this.cases.find(c => c.caseId === caseId);
    }

    getCasesByDCA(dcaId) {
        return this.cases.filter(c => c.assignedTo === dcaId);
    }

    getAllCases() {
        return this.cases;
    }

    deleteCase(caseId, deletedBy = 'ADMIN') {
        const caseIndex = this.cases.findIndex(c => c.caseId === caseId);
        if (caseIndex === -1) return null;

        const deletedCase = this.cases[caseIndex];

        // Remove the case
        this.cases.splice(caseIndex, 1);

        // Remove associated SLA timers
        this.slaTimers = this.slaTimers.filter(t => t.caseId !== caseId);

        // Log the deletion
        this.logAudit('CASE_DELETED', caseId, deletedBy, {
            deletedCase: {
                customer: deletedCase.customer,
                amount: deletedCase.amount,
                status: deletedCase.status
            }
        });

        return deletedCase;
    }

    logAudit(eventType, caseId, actor, metadata) {
        this.auditLog.push({
            id: this.auditLog.length + 1,
            timestamp: new Date().toISOString(),
            eventType,
            caseId,
            actor,
            metadata
        });
    }

    getAuditLog(caseId = null) {
        if (caseId) {
            return this.auditLog.filter(log => log.caseId === caseId);
        }
        return this.auditLog;
    }

    // SLA Management
    createSLATimer(caseId, slaType, deadlineHours) {
        const deadline = new Date();
        deadline.setHours(deadline.getHours() + deadlineHours);

        const timer = {
            id: this.slaTimers.length + 1,
            caseId,
            slaType,
            startTime: new Date().toISOString(),
            deadline: deadline.toISOString(),
            status: 'ACTIVE',
            breached: false
        };

        this.slaTimers.push(timer);
        return timer;
    }

    checkSLABreaches() {
        const now = new Date();
        const breaches = [];

        this.slaTimers.forEach(timer => {
            if (timer.status === 'ACTIVE' && new Date(timer.deadline) < now) {
                timer.breached = true;
                timer.status = 'BREACHED';
                breaches.push(timer);
                this.logAudit('SLA_BREACH', timer.caseId, 'SYSTEM', { slaType: timer.slaType });
            }
        });

        return breaches;
    }

    completeSLA(caseId, slaType) {
        const timer = this.slaTimers.find(t => t.caseId === caseId && t.slaType === slaType);
        if (timer) {
            timer.status = 'COMPLETED';
            timer.completedAt = new Date().toISOString();
        }
    }
}

module.exports = new CaseDatabase();
