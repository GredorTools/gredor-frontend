<script lang="ts" setup>
/**
 * En komponent för att redigera fastställelseintyget i årsredovisningen.
 * Hanterar information om beslut om resultatdisposition och underskrift av fastställelseintyget.
 */

import { type Arsredovisning } from "@/model/arsredovisning/Arsredovisning.ts";
import {
  FASTSTALLELSEINTYG_UNDERSKRIFT_ROLLER,
  isFaststallseintygRequiresStammansResultatdisposition,
  RESULTATDISPOSITION_BESLUT,
  RESULTATDISPOSITION_STAMMANS_DEFINITIONS,
  ResultatdispositionBeslutGodkannaForlust,
  ResultatdispositionBeslutGodkannaVinst,
  ResultatdispositionBeslutInteGodkannaForlust,
  ResultatdispositionBeslutInteGodkannaVinst,
} from "@/data/faststallelseintyg.ts";
import { handleEventForInputWithValueWhitelist } from "@/util/inputUtils.ts";
import { computed } from "vue";
import { isBeloppradMonetary } from "@/model/arsredovisning/beloppradtyper/BeloppradMonetary.ts";
import {
  personalNumberRegex,
  usePersonalNumberValidation,
} from "@/components/common/composables/usePersonalNumberValidation.ts";

/** Årsredovisningen som innehåller fastställelseintyget. */
const arsredovisning = defineModel<Arsredovisning>("arsredovisning", {
  required: true,
});

/** Personnummer på den som skriver under fastställelseintyget. */
const signerPnr = defineModel<string>("signerPnr", {
  required: true,
});

const { personalNumberCorrectFormatButInvalidLuhn } =
  usePersonalNumberValidation(signerPnr);

// Vi visar bara relevanta beslut för resultatdisposition, dvs alternativ för
// vinst om fritt eget kapital är >= 0 och förlust om fritt eget kapital är < 0
const availableResultatdispositionBeslut = computed(() => {
  const frittEgetKapital = arsredovisning.value.balansrakning.find(
    (balansrakning) =>
      balansrakning.taxonomyItemName === "se-gen-base:FrittEgetKapital",
  );

  if (!frittEgetKapital || !isBeloppradMonetary(frittEgetKapital)) {
    // Fritt eget kapital ej med i balansräkningen
    return RESULTATDISPOSITION_BESLUT;
  } else {
    const frittEgetKapitalBelopp = Number.parseInt(
      frittEgetKapital.beloppNuvarandeAr,
      10,
    );
    if (frittEgetKapitalBelopp >= 0) {
      return [
        ResultatdispositionBeslutGodkannaVinst,
        ResultatdispositionBeslutInteGodkannaVinst,
      ];
    } else if (frittEgetKapitalBelopp < 0) {
      return [
        ResultatdispositionBeslutGodkannaForlust,
        ResultatdispositionBeslutInteGodkannaForlust,
      ];
    } else {
      // Bör aldrig hända
      throw new Error("Ogiltigt belopp för fritt eget kapital");
    }
  }
});
</script>

<template>
  <div class="form-section">
    <div class="form-group">
      <label for="resultatdispositionBeslut">Beslut resultatdisposition:</label>
      <select
        id="resultatdispositionBeslut"
        v-model="arsredovisning.faststallelseintyg.resultatdispositionBeslut"
        class="form-select"
      >
        <option
          v-for="resultatdispositionBeslut in availableResultatdispositionBeslut"
          :key="resultatdispositionBeslut.xbrlId"
          :value="resultatdispositionBeslut"
        >
          {{ resultatdispositionBeslut.text }}
        </option>
      </select>
    </div>
    <div
      v-if="
        isFaststallseintygRequiresStammansResultatdisposition(
          arsredovisning.faststallelseintyg,
        )
      "
    >
      <strong class="d-block text-decoration-underline mb-2"
        >Istället beslöt årsstämman:</strong
      >
      <div class="d-grid gap-4" style="grid-template-columns: 1fr 1fr 1fr">
        <div
          v-for="definition in RESULTATDISPOSITION_STAMMANS_DEFINITIONS"
          :key="definition.key"
          class=""
        >
          <label :for="`resultatdispositionBeslutEgen-${definition.key}`">{{
            definition.textBefore
          }}</label>
          <input
            :id="`resultatdispositionBeslutEgen-${definition.key}`"
            v-model.trim="
              arsredovisning.faststallelseintyg.resultatdispositionStammans[
                definition.key
              ]
            "
            class="form-control"
            type="text"
            @beforeinput="
              (event) =>
                handleEventForInputWithValueWhitelist(
                  event as InputEvent,
                  /^\d*$/,
                )
            "
          />
          <label :for="`resultatdispositionBeslutEgen-${definition.key}`">{{
            definition.textAfter
          }}</label>
        </div>
      </div>
    </div>
  </div>
  <div class="form-section">
    <div class="form-group">
      <label for="resultatdispositionBeslut">Datum för årsstämma:</label>
      <input
        id="datum"
        v-model.trim="arsredovisning.faststallelseintyg.datumArsstamma"
        class="form-control"
        type="date"
      />
    </div>
  </div>
  <div class="form-section">
    <div class="row">
      <div class="form-group col">
        <label for="tilltalsnamn">Tilltalsnamn:</label>
        <input
          id="tilltalsnamn"
          v-model.trim="
            arsredovisning.faststallelseintyg.underskrift.tilltalsnamn
          "
          class="form-control"
          type="text"
        />
      </div>
      <div class="form-group col">
        <label for="efternamn">Efternamn:</label>
        <input
          id="efternamn"
          v-model.trim="arsredovisning.faststallelseintyg.underskrift.efternamn"
          class="form-control"
          type="text"
        />
      </div>
      <div class="form-group col">
        <label for="roll">Befattning:</label>
        <select
          id="roll"
          v-model="arsredovisning.faststallelseintyg.underskrift.roll"
          class="form-select"
        >
          <option
            v-for="roll in FASTSTALLELSEINTYG_UNDERSKRIFT_ROLLER"
            :key="roll"
            :value="roll"
          >
            {{ roll }}
          </option>
        </select>
      </div>
    </div>
    <div class="row">
      <div class="form-group col">
        <label for="personnummer">Personnummer:</label>
        <input
          id="personnummer"
          v-model.trim="signerPnr"
          :pattern="personalNumberRegex.source"
          maxlength="12"
          class="form-control"
          type="text"
        />
      </div>
      <div class="col d-flex align-items-center">
        Format: ÅÅÅÅMMDDXXXX<br />(12 siffror utan bindestreck)
      </div>
      <div class="col d-flex align-items-center">
        <strong v-if="personalNumberCorrectFormatButInvalidLuhn" class="ms-2"
          >Ogiltigt personnummer.</strong
        >
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import "@/assets/_variables.scss";

.form-section {
  margin: $spacing-lg 0;
  padding: $spacing-lg;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #f9f9f9;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: $spacing-lg;

  &:last-child {
    margin-bottom: 0;
  }
}

label {
  font-weight: bold;
  margin-bottom: $spacing-sm;
  color: #333;
}

.d-grid label {
  margin-bottom: 0;
}

.form-control,
.form-select {
  padding: 0.7rem;
}

h3 {
  font-size: $font-size-xl;
  margin-bottom: $spacing-md;
  color: #444;
}
</style>
