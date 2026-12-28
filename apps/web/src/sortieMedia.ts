// Le son passe par un élément <audio> (et non directement par les haut-parleurs) : c'est ce qui
// permet aux navigateurs d'afficher les contrôles média (clavier, écran verrouillé).
export function creerSortieMedia() {
  const ctx = new AudioContext();
  const sortie = ctx.createMediaStreamDestination();
  const element = new Audio();
  element.srcObject = sortie.stream;
  return { ctx, sortie, element };
}
