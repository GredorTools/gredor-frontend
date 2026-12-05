<script lang="ts" setup>
/**
 * En komponent för att fylla i användarens uppgifter, för användning vid anrop
 * till backend/Bolagsverket.
 */

import CommonWizardButtons, {
  type CommonWizardButtonsEmits,
} from "@/components/common/CommonWizardButtons.vue";
import type { CommonStepProps } from "@/components/tools/finish/common/steps/CommonStepProps.ts";
import CommonModalSubtitle from "@/components/common/CommonModalSubtitle.vue";
import { watch } from "vue";
import CommonDeleteButton from "@/components/common/CommonDeleteButton.vue";
import {
  personalNumberRegex,
  usePersonalNumberValidation,
} from "@/components/common/composables/usePersonalNumberValidation.ts";
import { emailRegex } from "@/components/common/composables/useEmailValidation.ts";

defineProps<CommonStepProps>();

/** Användarens personnummer. */
const personalNumber = defineModel<string>("personalNumber", {
  required: true,
});

/** Angivna e-postadresser för aviseringar från Bolagsverket. */
const notificationEmailList = defineModel<string[]>("notificationEmailList", {
  required: true,
});

const emit = defineEmits<CommonWizardButtonsEmits>();

const {
  personalNumberCorrectFormatButInvalidLuhn,
  personalNumberCorrectFormatAndValidLuhn,
} = usePersonalNumberValidation(personalNumber);

watch(
  notificationEmailList,
  () => {
    if (notificationEmailList.value.length === 0) {
      notificationEmailList.value.push("");
    }
  },
  { immediate: true },
);
</script>

<template>
  <div>
    <CommonModalSubtitle>
      Steg {{ currentStepNumber }}/{{ numSteps }}: Fyll i uppgifter
    </CommonModalSubtitle>

    <div>
      <h5>Personnummer</h5>
      <p>
        Fyll i ditt personnummer nedan. Du behöver kunna identifiera dig med
        BankID.
      </p>
      <p>
        Är det någon annan än du som ska skriva under fastställelseintyget?
        Skriv in ditt egna personnummer ändå; du kommer få möjlighet att ange
        denna person senare i flödet.
      </p>
      <p>Format: ÅÅÅÅMMDDXXXX (12 siffror utan bindestreck)</p>
      <input
        v-model.trim="personalNumber"
        data-testid="send-wizard-personalnumber-input"
        :pattern="personalNumberRegex.source"
        maxlength="12"
        placeholder="Skriv personnummer här…"
        type="text"
      />
      <strong v-if="personalNumberCorrectFormatButInvalidLuhn" class="ms-2"
        >Ogiltigt personnummer.</strong
      >
    </div>

    <div>
      <h5>E-post för aviseringar</h5>
      <p>
        Fyll i en e-postadress nedan för att få aviseringar från Bolagsverket
        gällande årsredovisningen som du laddar upp. Är det någon annan än du
        som ska signera fastställelseintyget rekommenderas att ange båda era
        e-postadresser.
      </p>
      <div
        v-for="(email, index) in notificationEmailList"
        :key="index"
        class="d-flex flex-row gap-2 mb-3"
      >
        <input
          v-model.trim="notificationEmailList[index]"
          :data-testid="`send-wizard-email-input-${index}`"
          :pattern="emailRegex.source"
          maxlength="250"
          placeholder="Skriv e-postadress här…"
          type="text"
        />
        <CommonDeleteButton
          v-if="notificationEmailList.length > 1"
          :data-testid="`send-wizard-email-delete-${index}`"
          description="Ta bort e-postadressen"
          @delete="notificationEmailList.splice(index, 1)"
        />
      </div>
      <button
        class="btn btn-outline-secondary"
        data-testid="send-wizard-email-add"
        @click="notificationEmailList.push('')"
      >
        Lägg till ytterligare en e-postadress (valfritt)
      </button>
    </div>

    <CommonWizardButtons
      :next-button-disabled="
        // Det ska finnas ett korrekt formaterat personnummer med korrekt
        // checksiffra
        !personalNumberCorrectFormatAndValidLuhn ||
        // Alla ifylla e-postfält måste vara giltiga e-postadresser...
        notificationEmailList.some(
          (notificationEmail) =>
            notificationEmail && !emailRegex.test(notificationEmail),
        ) ||
        // ...och det måste finnas minst en giltig e-postadress.
        notificationEmailList.filter((notificationEmail) =>
          emailRegex.test(notificationEmail),
        ).length < 1
      "
      @go-to-previous-step="emit('goToPreviousStep')"
      @go-to-next-step="emit('goToNextStep')"
    />
  </div>
</template>

<style lang="scss" scoped>
@import "@/assets/_variables.scss";

h5 {
  font-size: 1.15rem;
  margin-top: $spacing-xl;
}

input[type="text"] {
  width: 50%;
}
</style>
