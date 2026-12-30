"use strict";

// Rezepte je Gericht (ca. 4 Personen). "extra" steht nicht auf der Einkaufsliste.
const RECIPES = {
  burger: {
    time: "ca. 30 Min.",
    ingredients: ["600 g Rinderhack", "6 Burger Buns", "6 Scheiben Burger-Käse", "150 g Bacon", "1 Kopf Salat", "2 rote Zwiebeln", "2 Tomaten"],
    extra: "Salz, Pfeffer, Burgersoße",
    steps: [
      "Hack in 6 Portionen teilen, flach zu Patties formen, außen salzen und pfeffern.",
      "Bacon knusprig braten. Tomaten und Zwiebeln in Ringe schneiden, Salat waschen.",
      "Patties sehr heiß je 3–4 Minuten pro Seite braten, nach dem Wenden Käse auflegen.",
      "Buns kurz auf der Schnittfläche anrösten und belegen."
    ]
  },
  braten: {
    time: "ca. 3,5 Std.",
    ingredients: ["1,2 kg Schweineschulter mit Schwarte", "5 Zwiebeln", "1 Knolle Knoblauch", "2 Karotten", "1/2 Sellerie", "1 Stange Lauch", "2 EL Tomatenmark", "0,5 l dunkles Bier", "300 g Knödelbrot", "1 Bund Petersilie", "Kartoffeln", "Sahne-Meerrettich"],
    extra: "Salz, Pfeffer, Kümmel, Öl; für die Knödel 2 Eier und 250 ml Milch",
    steps: [
      "Ofen auf 160 °C vorheizen. Schwarte rautenförmig einschneiden, Fleisch mit Salz, Pfeffer, Kümmel und Knoblauch einreiben.",
      "Zwiebeln und Gemüse grob schneiden, im Bräter anrösten, Tomatenmark kurz mitrösten, mit etwas Bier ablöschen.",
      "Fleisch mit der Schwarte nach oben daraufsetzen und ca. 2,5–3 Stunden braten, ab und zu Bier angießen.",
      "Knödel: Knödelbrot mit warmer Milch, Eiern, gehackter Petersilie und Salz mischen, 20 Minuten ziehen lassen, formen und 20 Minuten in Salzwasser ziehen lassen.",
      "Zum Schluss 15–20 Minuten bei 220 °C (Oberhitze) die Kruste knusprig machen. Soße abseihen und abschmecken."
    ]
  },
  pflanzerl: {
    time: "ca. 1 Std.",
    ingredients: ["600 g gemischtes Hack", "2 altbackene Brötchen", "Semmelbrösel", "250 ml Gemüsebrühe", "Essig", "neutrales Öl", "1/2 Bund Schnittlauch"],
    extra: "1,2 kg festkochende Kartoffeln, 2 Eier, 2 Zwiebeln, Senf, Salz, Pfeffer, Petersilie",
    steps: [
      "Kartoffeln kochen, noch warm pellen und in Scheiben schneiden.",
      "Eine Zwiebel fein würfeln, mit heißer Brühe, 3–4 EL Essig, Senf, Salz und Pfeffer über die Kartoffeln geben, ziehen lassen. Dann Öl und Schnittlauch unterheben.",
      "Brötchen einweichen und ausdrücken, mit Hack, Eiern, der zweiten Zwiebel, Senf, Salz, Pfeffer und Petersilie verkneten.",
      "Pflanzerl formen, in Semmelbröseln wenden und bei mittlerer Hitze je 6–7 Minuten pro Seite braten."
    ]
  },
  spaetzle: {
    time: "ca. 30 Min.",
    ingredients: ["600 g Spätzle", "300 g Bergkäse, gerieben", "1 Packung Röstzwiebeln", "50 g Butter"],
    extra: "Salz, Pfeffer, Muskat",
    steps: [
      "Ofen auf 180 °C vorheizen. Spätzle nach Packung in Salzwasser erwärmen bzw. kochen.",
      "Auflaufform mit Butter fetten, Spätzle und Käse abwechselnd einschichten, würzen.",
      "Butterflöckchen darauf und 10–15 Minuten überbacken.",
      "Mit Röstzwiebeln bestreuen."
    ]
  },
  bolognese: {
    time: "ca. 1 Std.",
    ingredients: ["500 g gemischtes Hack", "Bergkäse, gerieben"],
    extra: "500 g Nudeln, 800 g passierte oder stückige Tomaten, 2 EL Tomatenmark, 1 Zwiebel, 1 Karotte, 1 Knoblauchzehe, Öl, Oregano, Salz, Pfeffer",
    steps: [
      "Zwiebel, Karotte und Knoblauch fein würfeln und in Öl anschwitzen.",
      "Hack dazugeben und kräftig anbraten, Tomatenmark kurz mitrösten.",
      "Tomaten und Gewürze dazu, mindestens 30–45 Minuten leise köcheln lassen.",
      "Nudeln kochen, mit Soße und Käse servieren."
    ]
  },
  ofen: {
    time: "ca. 1 Std.",
    ingredients: ["1,2 kg Kartoffeln (groß)", "500 g Quark", "1/2 Bund Schnittlauch"],
    extra: "Öl, Salz, Pfeffer, ein Schuss Milch, evtl. weitere Kräuter",
    steps: [
      "Ofen auf 200 °C vorheizen. Kartoffeln waschen, mehrmals einstechen, ölen und salzen.",
      "45–60 Minuten backen, bis sie innen weich sind.",
      "Quark mit Milch glatt rühren, Schnittlauch unterheben, abschmecken.",
      "Kartoffeln aufschneiden und mit dem Kräuterquark füllen."
    ]
  },
  biskoff: {
    time: "ca. 30 Min. + mind. 2 Std. kühlen",
    servings: "ca. 8–10 Portionen",
    ingredients: ["600 g Karamellkekse (Lotus) für die Creme", "120 g Butter", "240 ml Milch", "360 g gezuckerte Kondensmilch", "500 g Mascarpone", "400 ml Sahne", "80 g Puderzucker", "1 Prise Vanillezucker", "200 g Karamellkekse zum Schichten und Garnieren"],
    extra: "nichts",
    steps: [
      "Biscoff-Creme zubereiten: 600 g Karamellkekse fein zerkleinern (Mixer oder im Beutel zerbröseln). 120 g Butter und 240 ml Milch erwärmen, bis die Butter geschmolzen ist. 360 g gezuckerte Kondensmilch unterrühren, dann die Keksbrösel einarbeiten, bis eine glatte Creme entsteht.",
      "Creme abkühlen lassen (ca. 15 Min.): Sie dickt dabei nach. Sie soll streichfähig, aber nicht heiß sein, bevor sie geschichtet wird.",
      "Mascarpone-Topping aufschlagen: 500 g Mascarpone, 400 ml Sahne, 80 g Puderzucker und 1 Prise Vanillezucker zusammen cremig aufschlagen, bis die Masse Spuren hält (nicht zu lange, sonst wird sie körnig).",
      "Schichten: 200 g Karamellkekse grob zerbröseln. In einer großen Schüssel abwechselnd schichten: Keksbrösel, Biscoff-Creme, Mascarpone-Creme, je nach Schüsseltiefe zwei bis drei Lagen.",
      "Kühl stellen: Mindestens 2 Stunden, besser über Nacht, damit sich die Schichten setzen.",
      "Garnieren und servieren: Vor dem Servieren mit restlichen Keksbröseln oder ganzen Keksen dekorieren."
    ]
  },
  pfann: {
    time: "ca. 30 Min.",
    ingredients: ["300 g Mehl", "4 Eier", "500 ml Milch"],
    extra: "1 Prise Salz, Butter oder Öl zum Braten",
    steps: [
      "Mehl, Milch und Salz glatt rühren, dann die Eier unterrühren.",
      "Teig 15 Minuten quellen lassen.",
      "Etwas Fett in der Pfanne erhitzen, Teig dünn verteilen und von beiden Seiten goldbraun backen."
    ]
  }
};
