const normalize = (value) => value.toLocaleLowerCase("nl-BE")
    .normalize("NFD").replace(/\p{Diacritic}/gu, "");

for (const input of document.querySelectorAll("input[data-target]")) {
    const group = document.getElementById(input.dataset.target);
    const empty = document.getElementById(group.id + "-leeg");
    const rows = [...group.querySelectorAll("[data-search]")];
    const extras = document.querySelector('[data-extra="' + group.id + '"]');
    const extraRows = extras ? [...extras.querySelectorAll("[data-search]")] : [];
    input.closest(".filter").hidden = false;

    const matches = (row, words) => {
        const description = normalize(row.dataset.search);
        return words.every((word) => description.includes(word));
    };

    input.addEventListener("input", () => {
        const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
        for (const row of [...rows, ...extraRows]) row.hidden = !matches(row, words);
        if (extras) extras.hidden = extraRows.every((row) => row.hidden);
        empty.hidden = [...rows, ...extraRows].some((row) => !row.hidden);
    });
}
