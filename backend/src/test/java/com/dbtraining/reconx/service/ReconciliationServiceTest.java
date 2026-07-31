package com.dbtraining.reconx.service;

import com.dbtraining.reconx.dto.ReconResult;
import com.dbtraining.reconx.model.EquityTrade;
import com.dbtraining.reconx.model.ReconciliationRule;
import com.dbtraining.reconx.model.Side;
import com.dbtraining.reconx.model.TradeRef;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ReconciliationServiceTest {

    private final ReconciliationEngine engine = new ReconciliationEngine();

    @Test
    void testReconcile_savesResultWithMatchedStatus() {
        EquityTrade internal = EquityTrade.builder()
                .tradeRef(TradeRef.of("TRD-1"))
                .instrumentSymbol("SAP.DE")
                .price(new BigDecimal("100"))
                .quantity(new BigDecimal("10"))
                .currency("EUR")
                .side(Side.BUY)
                .tradeDate(LocalDate.now())
                .counterpartyId(1L)
                .build();

        EquityTrade external = EquityTrade.builder()
                .tradeRef(TradeRef.of("TRD-1"))
                .instrumentSymbol("SAP.DE")
                .price(new BigDecimal("100"))
                .quantity(new BigDecimal("10"))
                .currency("EUR")
                .side(Side.BUY)
                .tradeDate(LocalDate.now())
                .counterpartyId(1L)
                .build();

        List<ReconResult> results = engine.reconcile(List.of(internal), List.of(external), ReconciliationRule.EXACT);

        assertThat(results).hasSize(1);
        assertThat(results.get(0).tradeRef()).isEqualTo("TRD-1");
        assertThat(results.get(0).status()).isEqualTo(ReconResult.Status.MATCHED);
    }
}