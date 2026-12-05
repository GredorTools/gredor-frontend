<script lang="ts" setup>
/**
 * En komponent som hanterar att faktiskt överföra årsredovisningen till
 * Bolagsverket. Användaren får även en länk till det egna utrymmet hos
 * Bolagsverket för att signera årsredovisningen.
 */

import { onMounted, ref } from "vue";
import type { Arsredovisning } from "@/model/arsredovisning/Arsredovisning.ts";
import CommonWizardButtons, {
  type CommonWizardButtonsEmits,
} from "@/components/common/CommonWizardButtons.vue";
import type { CommonStepProps } from "@/components/tools/finish/common/steps/CommonStepProps.ts";
import CommonModalSubtitle from "@/components/common/CommonModalSubtitle.vue";
import { useModalStore } from "@/components/common/composables/useModalStore.ts";
import { useSubmitSubmissionApi } from "@/api/composables/useSubmitSubmissionApi.ts";

const props = defineProps<
  CommonStepProps & {
    /** Årsredovisningen som ska skickas in till Bolagsverket. */
    arsredovisning: Arsredovisning;

    /** Årsredovisningen i iXBRL-format. */
    ixbrl: string;

    /** Anvigna e-postadresser för aviseringar från Bolagsverket. */
    notificationEmailList: string[];

    /** Personnummer på den som skriver under fastställelseintyget. */
    signerPnr: string;
  }
>();

const emit = defineEmits<CommonWizardButtonsEmits>();

const { showMessageModal } = useModalStore();
const { loading, submitSubmission } = useSubmitSubmissionApi({
  apiErrorHandler: (error) =>
    showMessageModal(error, "Fel vid kommunikation med Bolagsverket"),
  exceptionHandler: (e) =>
    showMessageModal(
      `Teknisk information: ${e.message}`,
      "Fel vid kommunikation med Bolagsverket",
    ),
});

const result = ref<Awaited<ReturnType<typeof submitSubmission>>>();

async function performRequest() {
  result.value = await submitSubmission({
    arsredovisning: props.arsredovisning,
    ixbrl: props.ixbrl,
    notificationEmailList: props.notificationEmailList,
    signerPnr: props.signerPnr,
  });
}

onMounted(() => {
  // Timeout så att komponenten hinner renderas
  setTimeout(() => {
    performRequest();
  }, 100);
});
</script>

<template>
  <div>
    <CommonModalSubtitle>
      Steg {{ currentStepNumber }}/{{ numSteps }}: Ladda upp
    </CommonModalSubtitle>

    <div v-if="loading">Laddar upp – det kan ta några sekunder…</div>

    <div v-if="result != null">
      <p v-if="result.avsandare === result.undertecknare">
        Årsredovisningen är nu uppladdad till ditt egna utrymme hos
        Bolagsverket.
      </p>
      <p v-else>
        Årsredovisningen är nu uppladdad till eget utrymme för
        <strong>
          {{ arsredovisning.faststallelseintyg.underskrift.tilltalsnamn }}
          {{ arsredovisning.faststallelseintyg.underskrift.efternamn }}</strong
        >.
      </p>

      <p>
        <a
          v-if="result.avsandare === result.undertecknare"
          :href="result.url"
          target="_blank"
        >
          Du kan nu klicka här för att signera den.
        </a>
        <template v-else>
          {{ arsredovisning.faststallelseintyg.underskrift.tilltalsnamn }}
          {{ arsredovisning.faststallelseintyg.underskrift.efternamn }} kan nu
          signera årsredovisningen i
          <a :href="result.url" target="_blank"
            >Bolagsverkets e&#x2011;tjänst.</a
          >
        </template>
      </p>

      <p>
        Länken till e-tjänsten ska också ha skickats till den/de
        e&#x2011;postadresser du angav.
      </p>

      <p class="mb-0">
        <strong>
          Observera att årsredovisningen inte är mottagen av Bolagsverket förrän
          man har signerat den i deras e-tjänst.
        </strong>
      </p>
    </div>

    <CommonWizardButtons
      :next-button-disabled="result == null"
      next-button-text="Stäng"
      previous-button-disabled
      @go-to-previous-step="emit('goToPreviousStep')"
      @go-to-next-step="emit('goToNextStep')"
    />
  </div>
</template>

<style lang="scss" scoped>
a {
  font-weight: bold;
}
</style>
