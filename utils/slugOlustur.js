const slugify = require('slugify');
const { Op } = require('sequelize');


const slugOlustur = (metin) => {
    return slugify(metin || '', {
        lower: true,
        strict: true,
        locale: 'tr'
    });
};

const benzersizslugolstur = async (Model, metin, haricId = null) => {
    const temelSlug = slugOlustur(metin) || 'icerik';
    let adaySlug = temelSlug;
    let sayac = 2;
    while (true) {
        const kosul = haricId ? { slug: adaySlug, id: { [Op.ne]: haricId } } : { slug: adaySlug };
        const mevcut = await Model.findOne({ where: kosul });
        if (!mevcut) {
            return adaySlug;
        }
        adaySlug = `${temelSlug}-${sayac}`;
        sayac++;
    }
};

module.exports = {
    slugOlustur,
    benzersizslugolstur

};
