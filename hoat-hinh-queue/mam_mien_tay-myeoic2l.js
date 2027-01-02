(() => {
  window.KICH = {
    phang: 1, boi: ["choNoi","bep","tiem","sg"],
    canh: [
      (u, d, w) => { N2.cam(540, 806, 1.03); TC.choNoi(u, () => { XOM.anHai(340, 1186, 1.08, { u, ve: 'hoang', noi: (u % 1.6) < 0.8, nhin: .6, tayP: [130, -330], kt: [0, 'xoe'] }); XOM.baNam(760, 1186, 1.08, { u, lat: 1, ve: 'cuoi', noi: (u % 1.6) >= 0.8, nhin: .6, tayT: [-130, -330], kt: ['xoe', 0] }) }) },
      (u, d, w) => { N2.cam(540, 806, 1.03); TC.bep(u, () => { XOM.baNam(340, 1186, 1.08, { u, ve: 'cuoi', noi: (u % 1.6) < 0.8, nhin: .6, tayP: [130, -330], kt: [0, 'xoe'] }); XOM.anHai(760, 1186, 1.08, { u, lat: 1, ve: 'ngo', noi: (u % 1.6) >= 0.8, nhin: .6, tayT: [-130, -330], kt: ['xoe', 0] }) }) },
      (u, d, w) => { N2.cam(540, 806, 1.03); TC.tiem(u, () => { XOM.coTho(340, 1186, 1.08, { u, ve: 'cuoi', noi: (u % 1.6) < 0.8, nhin: .6, tayP: [130, -330], kt: [0, 'xoe'] }); XOM.chuBay(760, 1186, 1.08, { u, lat: 1, ve: 'liec', noi: (u % 1.6) >= 0.8, nhin: .6, tayT: [-130, -330], kt: ['xoe', 0] }) }) },
      (u, d, w) => { N2.cam(540, 806, 1.03); SG.quan(u, () => { XOM.anHai(340, 1186, 1.08, { u, ve: 'cuoi', noi: (u % 1.6) < 0.8, nhin: .6, tayP: [130, -330], kt: [0, 'xoe'] }); XOM.coTho(760, 1186, 1.08, { u, lat: 1, ve: 'cuoi', noi: (u % 1.6) >= 0.8, nhin: .6, tayT: [-130, -330], kt: ['xoe', 0] }) }) }
    ]
  };
})();
