/* ============================================================
   mapsee.js — the IB map: what you will see in the plant cell (28 Nov 2026).
   The map's window for a topic lists its statements, and under a statement one line for each place says what the
   student will SEE there (Daniel, 21 Nov 2026: "what is that I'm going to observe?"; js/game/mapsee.js has the rule and
   the statements' names; js/game/ibmap.js reads this file when the map opens). The plant cell's lines are here, in the
   same shape: door -> statement -> [[step, line], …].
   step  the number the student sees on the step, from 1. It is a step whose IB lines carry that statement: the comment
         above the step's lines in text.js COURSE.ib, and the statement's own entry in text.js IBMARK, which says
         which line, name or film is marked when the row is pressed (tools/plant-mapsee.mjs proves each one).
   line  what is ON THE PICTURE there with IB on, one sentence, at most 12 words, no code. Where the picture does not
         show a statement that the step's IB line teaches in words, the line says what the picture shows, then "the IB
         line …": never a promise of a picture that is not there. "Film:" means the film in that step's IB box.
         A line never gives the answer to what a step asks the student to find (step 4: the three structures).
         (29 Nov 2026, two science reads) A line says ONLY what the step's own lines, marked words and picture say:
         no term that the step does not use ("an integral protein"), no shot that is another
         statement's. It uses the statement's own term where the step has it (by-product, photolysis,
         condensation, hypertonic, active site), no phrasal verb, and no "it" or "they".
   A statement taught in several steps has one line, at the step with the best picture; a second only where the steps
   show different things. All 55 statements of the map's PLANT list (js/game/ibmap.js).
   This file imports nothing, so the checks can read it.
   ============================================================ */
export const LINES = {
  plant: {
    'A1.1.3': [[1, 'Film: water molecules in a cell wall, joined by hydrogen bonds.']],
    'A2.2.2': [[2, 'One palisade cell, 72 µm long, with a scale bar.']],
    'A2.2.6': [[3, 'A cell cut open: nucleus, mitochondria, Golgi apparatus, plasma membrane.']],
    'A2.2.8': [[4, 'Three structures that your animal cell does not have: find them.'], [12, 'Press "Look inside a potato": starch grains in plastids, no chloroplasts.']],
    'A2.2.10': [[4, 'Three structures of a plant cell, to identify in electron micrographs.'], [17, 'Microvilli on five cells of a villus; the IB line: electron micrographs.']],
    'A2.2.11': [[4, 'Three structures to draw and to annotate with their functions.'], [17, 'Microvilli: the IB line asks you to draw and annotate them.']],
    'B1.1.2': [[7, 'Glucose monomers link by condensation; each reaction forms one water molecule.']],
    'B1.1.3': [[8, 'At night the starch grain shrinks; press its name to see hydrolysis.'], [14, 'Amylase cuts a starch chain into maltose; the IB line says hydrolysis.']],
    /* (29 Nov 2026: one row. A second sent the student to the potato cell, step 12, where no IB line says B1.1.5: a row
       opens its step with the statement's own words marked, text.js IBMARK, and there were none to mark) */
    'B1.1.5': [[7, 'A starch chain coils as glucose is added: a compact store.']],
    'B1.1.6': [[9, 'The cell wall from near: layers of straight cellulose fibres.']],
    'B2.1.1': [[10, 'The plasma membrane against the cell wall: two layers of phospholipids.']],
    'B2.1.2': [[10, 'Press "hydrophobic core": the middle of the bilayer, a barrier.']],
    'B2.1.4': [[10, 'Proteins embedded in the bilayer, and one attached to its surface.'], [18, 'Maltase: an enzyme embedded in the plasma membrane.']],
    'B2.1.7': [[19, 'The IB line: pump proteins use ATP; here pumps move no glucose.']],
    'B2.1.8': [[10, 'The membrane and its proteins; the IB line explains selective permeability.']],
    'B2.1.10': [[10, 'Phospholipids with proteins among them: the fluid mosaic model.']],
    'B2.1.16': [[19, 'Glucose enters the cells of a villus; the IB line names cotransporters.']],
    'B2.2.1': [[3, 'The organelles of the cut cell; the cytoplasm is not one.']],
    'B2.2.5': [[5, 'One chloroplast cut open: stacks of thylakoids, with stroma round them.']],
    'B2.2.7': [[3, 'The cut cell; the IB line: free ribosomes, rough endoplasmic reticulum.']],
    'B2.2.8': [[3, 'The small gold stacks in the cut cell: its Golgi apparatus.']],
    'B2.3.6': [[17, 'The surface of five cells of a villus, where materials are exchanged.']],
    'B2.3.7': [[17, 'Thousands of microvilli on each cell: a larger surface area-to-volume ratio.']],
    'B3.1.7': [[1, 'Film: carbon dioxide diffuses in through a stoma to the mesophyll cells.']],
    'B3.1.8': [[1, 'A transverse section of a leaf, with the names of its tissues.']],
    'B3.1.9': [[1, 'Film: the stomata are open for carbon dioxide; water vapour diffuses out.']],
    'B3.2.1': [[16, 'A net of narrow, branching capillaries inside one villus.']],
    'B3.2.7': [[1, 'Film: tension draws water up the xylem vessels of the leaf.']],
    'B3.2.18': [[12, 'Translocation: carbon compounds move in the phloem, from source to sink.']],
    'B4.2.4': [[15, 'Inside the small intestine: folds covered with villi, where food is absorbed.']],
    'C1.1.3': [[7, 'Glucose is built into starch: an anabolic reaction.'], [14, 'Amylase digests starch into maltose: a catabolic reaction.']],
    'C1.1.4': [[14, 'One amylase molecule: a globular protein with an active site.']],
    'C1.1.5': [[14, 'Starch binds to amylase; the IB line describes induced fit.']],
    'C1.1.6': [[18, 'Press Digest: each maltose moves to the active site of maltase.']],
    'C1.1.11': [[14, 'Amylase works outside cells, in saliva: an extracellular reaction.']],
    'C1.2.1': [[20, 'The loop closed; the IB line: ATP distributes energy within the cell.']],
    'C1.2.2': [[20, 'The loop closed; the IB line: ATP for the synthesis of amylase.']],
    'C1.2.4': [[20, 'The loop closed; the IB line: cell respiration produces ATP.']],
    'C1.2.5': [[20, 'The loop closed; the IB line: aerobic respiration needs mitochondria.']],
    'C1.3.1': [[6, 'Light on: light energy is transformed to chemical energy in glucose.']],
    'C1.3.2': [[6, 'Carbon dioxide, and hydrogen from split water, form glucose.']],
    'C1.3.3': [[6, 'Light on: oxygen, a by-product, comes from the split water.']],
    'C1.3.5': [[5, 'Press "photosynthetic pigments": pigments absorb specific wavelengths of light.']],
    'C1.3.11': [[6, 'Press "thylakoid membrane": photosystem II splits water: photolysis.']],
    'C1.3.12': [[6, 'The thylakoid membrane from near; the IB line names chemiosmosis.']],
    'C1.3.13': [[6, 'The thylakoid membrane; the IB line: photosystem I reduces NADP.']],
    /* (29 Nov 2026, the science read: at step 6, not step 5. The guide's words are WHERE photolysis, chemiosmosis and the
       reduction of NADP occur in a thylakoid: the card of "thylakoid membrane" says exactly that; the card of step 5's
       "thylakoid" says the adaptations of the chloroplast, B2.2.5) */
    'C1.3.14': [[6, 'Press "thylakoid membrane": the light-dependent reactions occur here.']],
    'C1.3.15': [[6, 'Carbon dioxide is used in the stroma; the IB line names Rubisco.']],
    'C1.3.16': [[6, 'Glucose forms in the stroma; the IB line names triose phosphate.']],
    'D2.3.2': [[11, 'Film: water moves out of the cell into a hypertonic medium.']],
    'D2.3.3': [[11, 'Film: arrows show the net movement of water, out, then in.']],
    'D2.3.6': [[11, 'Film: the cell plasmolysed, then turgor pressure in a hypotonic medium.']],
    /* (29 Nov 2026, the science read: no row for the statement that says what water potential IS, the eighth of D2.3.
       Step 11 only names water potential, in the line of the two statements below; the water potential view shows
       it. It left the map's PLANT list the same day) */
    'D2.3.9': [[11, 'The firm cell; the IB line: from higher to lower water potential.']],
    'D2.3.10': [[11, 'Arrows: pressure on the wall; the IB line: solute and pressure potential.']],
    'D3.3.3': [[20, 'The loop closed; the IB line names insulin and glucagon.']]
  }
};
