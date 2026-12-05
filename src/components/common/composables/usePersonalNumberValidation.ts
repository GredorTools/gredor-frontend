import { computed, type MaybeRefOrGetter, toValue } from "vue";
import LuhnAlgorithm from "@designbycode/luhn-algorithm";

export const personalNumberRegex = /^\d{12}$/v;

export function usePersonalNumberValidation(
  personalNumber: MaybeRefOrGetter<string>,
) {
  /**
   * Huruvida det är ett tolvsiffrigt personnummer (obs: säger inget om
   * checksiffran är korrekt eller inte).
   */
  const personalNumberCorrectFormat = computed(() =>
    personalNumberRegex.test(toValue(personalNumber)),
  );

  /**
   * Huruvida det är ett tolvsiffrigt personnummer med ogiltig checksiffra.
   */
  const personalNumberCorrectFormatButInvalidLuhn = computed(
    () =>
      personalNumberCorrectFormat.value &&
      !LuhnAlgorithm.isValid(toValue(personalNumber).substring(2)),
  );

  /**
   * Huruvida det är ett tolvsiffrigt personnummer med giltig checksiffra.
   */
  const personalNumberCorrectFormatAndValidLuhn = computed(
    () =>
      personalNumberCorrectFormat.value &&
      !personalNumberCorrectFormatButInvalidLuhn.value,
  );

  return {
    personalNumberCorrectFormat,
    personalNumberCorrectFormatButInvalidLuhn,
    personalNumberCorrectFormatAndValidLuhn,
  };
}
