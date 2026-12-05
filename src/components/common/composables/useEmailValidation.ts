import { computed, type MaybeRefOrGetter, toValue } from "vue";

export const emailRegex =
  // eslint-disable-next-line no-useless-escape
  /^[a-zA-Z0-9.!#$%\&'*+\/=?^_`\{\|\}~\-]+@[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)+$/v;

export function useEmailValidation(email: MaybeRefOrGetter<string>) {
  /**
   * Huruvida det är en giltig e-psotadress.
   */
  const emailCorrectFormat = computed(() => emailRegex.test(toValue(email)));

  return {
    emailCorrectFormat,
  };
}
