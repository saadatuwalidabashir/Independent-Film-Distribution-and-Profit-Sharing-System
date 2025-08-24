import { describe, it, expect, beforeEach } from "vitest"

describe("Distribution Agreement Contract", () => {
  let distributionAgreement
  
  beforeEach(() => {
    distributionAgreement = {
      nextAgreementId: 1,
      agreements: new Map(),
      territoryRights: new Map(),
      agreementTerms: new Map(),
    }
  })
  
  describe("Agreement Creation", () => {
    it("should create distribution agreement successfully", () => {
      const agreementData = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR123",
        territory: "North America",
        startDate: 1640995200,
        endDate: 1672531200,
        revenueSplit: 5000, // 50%
        minimumGuarantee: 100000,
        marketingCommitment: 50000,
        exclusive: true,
      }
      
      const result = createAgreement(distributionAgreement, agreementData)
      
      expect(result.success).toBe(true)
      expect(result.agreementId).toBe(1)
      expect(distributionAgreement.agreements.has(1)).toBe(true)
      expect(distributionAgreement.territoryRights.has("1-North America")).toBe(true)
    })
    
    it("should reject agreement with invalid date range", () => {
      const agreementData = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR123",
        territory: "North America",
        startDate: 1672531200,
        endDate: 1640995200, // End before start
        revenueSplit: 5000,
        minimumGuarantee: 100000,
        marketingCommitment: 50000,
        exclusive: true,
      }
      
      const result = createAgreement(distributionAgreement, agreementData)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
    
    it("should reject agreement with territory conflict", () => {
      // Create first agreement
      const firstAgreement = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR123",
        territory: "North America",
        startDate: 1640995200,
        endDate: 1672531200,
        revenueSplit: 5000,
        minimumGuarantee: 100000,
        marketingCommitment: 50000,
        exclusive: true,
      }
      createAgreement(distributionAgreement, firstAgreement)
      
      // Try to create conflicting agreement
      const conflictingAgreement = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR456",
        territory: "North America", // Same territory
        startDate: 1640995200,
        endDate: 1672531200,
        revenueSplit: 4000,
        minimumGuarantee: 80000,
        marketingCommitment: 40000,
        exclusive: true,
      }
      
      const result = createAgreement(distributionAgreement, conflictingAgreement)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-TERRITORY-CONFLICT")
    })
  })
  
  describe("Agreement Terms", () => {
    beforeEach(() => {
      const agreementData = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR123",
        territory: "North America",
        startDate: 1640995200,
        endDate: 1672531200,
        revenueSplit: 5000,
        minimumGuarantee: 100000,
        marketingCommitment: 50000,
        exclusive: true,
      }
      createAgreement(distributionAgreement, agreementData)
    })
    
    it("should set agreement terms successfully", () => {
      const terms = {
        agreementId: 1,
        theatrical: true,
        streaming: true,
        dvd: false,
        tv: true,
        merchandising: false,
        sequel: false,
      }
      
      const result = setAgreementTerms(distributionAgreement, terms)
      
      expect(result.success).toBe(true)
      expect(distributionAgreement.agreementTerms.has(1)).toBe(true)
    })
  })
  
  describe("Agreement Extensions", () => {
    beforeEach(() => {
      const agreementData = {
        filmId: 1,
        distributor: "SP2DISTRIBUTOR123",
        territory: "North America",
        startDate: 1640995200,
        endDate: 1672531200,
        revenueSplit: 5000,
        minimumGuarantee: 100000,
        marketingCommitment: 50000,
        exclusive: true,
      }
      createAgreement(distributionAgreement, agreementData)
    })
    
    it("should extend agreement successfully", () => {
      const newEndDate = 1704067200 // One year later
      const result = extendAgreement(distributionAgreement, 1, newEndDate)
      
      expect(result.success).toBe(true)
      const agreement = distributionAgreement.agreements.get(1)
      expect(agreement.endDate).toBe(newEndDate)
    })
    
    it("should reject extension with earlier date", () => {
      const newEndDate = 1640995200 // Earlier than current end date
      const result = extendAgreement(distributionAgreement, 1, newEndDate)
      
      expect(result.success).toBe(false)
      expect(result.error).toBe("ERR-INVALID-INPUT")
    })
  })
})

// Mock implementation functions
function createAgreement(contract, agreementData) {
  if (agreementData.endDate <= agreementData.startDate) {
    return { success: false, error: "ERR-INVALID-INPUT" }
  }
  if (agreementData.revenueSplit > 10000) {
    return { success: false, error: "ERR-INVALID-INPUT" }
  }
  if (!agreementData.territory || agreementData.territory.length === 0) {
    return { success: false, error: "ERR-INVALID-INPUT" }
  }
  
  const territoryKey = `${agreementData.filmId}-${agreementData.territory}`
  if (contract.territoryRights.has(territoryKey)) {
    return { success: false, error: "ERR-TERRITORY-CONFLICT" }
  }
  
  const agreementId = contract.nextAgreementId
  contract.agreements.set(agreementId, {
    ...agreementData,
    producer: "SP2PRODUCER123",
    createdAt: Date.now(),
    status: "active",
  })
  
  contract.territoryRights.set(territoryKey, {
    agreementId,
    distributor: agreementData.distributor,
    exclusive: agreementData.exclusive,
    startDate: agreementData.startDate,
    endDate: agreementData.endDate,
  })
  
  contract.nextAgreementId++
  return { success: true, agreementId }
}

function setAgreementTerms(contract, terms) {
  if (!contract.agreements.has(terms.agreementId)) {
    return { success: false, error: "ERR-AGREEMENT-NOT-FOUND" }
  }
  
  contract.agreementTerms.set(terms.agreementId, {
    theatricalRights: terms.theatrical,
    streamingRights: terms.streaming,
    dvdRights: terms.dvd,
    tvRights: terms.tv,
    merchandisingRights: terms.merchandising,
    sequelRights: terms.sequel,
  })
  
  return { success: true }
}

function extendAgreement(contract, agreementId, newEndDate) {
  const agreement = contract.agreements.get(agreementId)
  if (!agreement) {
    return { success: false, error: "ERR-AGREEMENT-NOT-FOUND" }
  }
  if (newEndDate <= agreement.endDate) {
    return { success: false, error: "ERR-INVALID-INPUT" }
  }
  
  contract.agreements.set(agreementId, {
    ...agreement,
    endDate: newEndDate,
  })
  
  return { success: true }
}
