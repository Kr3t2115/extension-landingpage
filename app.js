
let filters = "ALL" // "ALL" / "ACTIVE" / "INACTIVE"

let data = []

const lightmodeImageChangePath = "assets/images/icon-sun.svg";
const darkmodeImageChangePath = "assets/images/icon-moon.svg";

const cardTemplate = document.getElementById("cardTemplate").innerHTML;

const cardTemplateData = {
    ":imagePath:": "logo",
    ":name:": "name",
    ":desc:": "description",
    ":isActive:": "isActive",
    ":id:": "id",
    ":activeClass:" : "active",
}

// functions

const changeTheme = (mode) => {
    if(mode) {
        document.querySelector('body').classList.add('darkmode');
        localStorage.setItem('theme', "darkmode");
        document.querySelector('#headerButtonImage').src = lightmodeImageChangePath;
    }
    else {
        document.querySelector('body').classList.remove('darkmode');
        localStorage.setItem('theme', "lightmode");
        document.querySelector('#headerButtonImage').src = darkmodeImageChangePath;
    }
}

const fetchData =  () => {
    return fetch('data.json');
}

const updateData = () => {
    localStorage.setItem('data', JSON.stringify(data));
}

const getData = () => {
    return JSON.parse(localStorage.getItem('data'));
}


const openModal = () => {
    document.querySelector('.modal').classList.add("open");
}

const closeModal = () => {
    document.querySelector('.modal').classList.remove("open");
}

const showToast = (text) => {
    let id = crypto.randomUUID();

    let toastTemplate =  document.querySelector('#toastTemplate').innerHTML;

    toastTemplate = toastTemplate.replace(":text:", text);
    toastTemplate = toastTemplate.replace(":id:", id);

    document.querySelector('.toast-container').innerHTML += toastTemplate;

    setTimeout(()=>{
        document.querySelector(`.toast[data-toastid="${id}"]`).classList.add("hide");

        setTimeout(()=>{
            document.querySelector(`.toast[data-toastid="${id}"]`).remove();
        }, 1000)
    }, 3000)
}


const addActivities = () => {
    document.querySelectorAll('#cardList .card .card-actions .active-extension').forEach(button => {
        button.addEventListener('click', function() {
            const card = this.closest('.card');

            if (card) {
                const extensionId = card.dataset.id;

                const record = data.find((item) => item.id === extensionId);

                if(record) {
                    const activeExtensionDiv = this.closest('.active-extension');

                    if (record.isActive) {
                        activeExtensionDiv.classList.remove('active');
                    } else {
                        activeExtensionDiv.classList.add('active');
                    }

                    data = data.map((item) => {
                        if(item.id === extensionId) {
                            item.isActive = !item.isActive;
                        }

                        return item;
                    })

                    showToast("Extension " + (record.isActive ? "Active" : "Inactive"))

                    if(filters === "ACTIVE" || filters === "INACTIVE") {
                        card.classList.add('hide');
                        setTimeout(()=>{
                            changeFilters(filters)
                        },1000)
                    }
                    else {
                        changeFilters(filters)
                    }


                    updateData()
                }

            }

        });
    });


    document.querySelectorAll('#cardList .card .card-actions .remove').forEach(button => {

        button.addEventListener('click', function() {
            const card = this.closest('.card');

            if(card) {
                const extensionId = card.dataset.id;
                openModal();
                document.querySelector('#removedId').value = extensionId;
            }

        })
    });
}

document.querySelector("#closeModal").addEventListener('click', closeModal);


document.querySelector("#removeButton").addEventListener('click', () => {

    const removedId =  document.querySelector('#removedId').value

    data.map((item) => {
        if(item.id !== removedId) {
            return item;
        }
        else {
            item.deleted = true;
            item.isActive = false;
        }
    })

    updateData();
    closeModal()
    document.querySelector('#removedId').value = ""
    showToast("Extension removed")

    const card = document.querySelector(`.card[data-id="${removedId}"]`);
    card.classList.add('hide');

    setTimeout(()=>{
        changeFilters(filters)
    }, 1000)

});

const restoreRemoved = () => {
    data.map((item) => {
        if(item.deleted) {
            item.deleted = false;
        }
        return item;
    })
    updateData();
    changeFilters(filters)
}

const createCard = (data) => {
    let tempCardHTML = cardTemplate;
    for (const [placeholder, key] of Object.entries(cardTemplateData)) {

        if(placeholder === ":activeClass:") {
            tempCardHTML = tempCardHTML.replace(placeholder, data.isActive ? "active" : "");
        }
        else {
            tempCardHTML = tempCardHTML.replace(placeholder, data[key]);
        }
    }

    return tempCardHTML;
};

document.querySelector('.restore-removed').addEventListener('click', () => {
    restoreRemoved();
})

const createList = () => {
    let tempList = "";

    if(filters === "ALL") {
      data.map((item) => {

          if(item.deleted === false) {
              tempList += createCard(item);
          }
      })
    }

    if(filters === "ACTIVE") {
        data.map((item) => {
            if(item.isActive === true && item.deleted === false) {
                tempList += createCard(item);
            }
        })
    }

    if(filters === "INACTIVE") {
        data.map((item) => {
            if(item.isActive === false && item.deleted === false) {
                tempList += createCard(item);
            }
        })
    }

    document.querySelector('#cardList').innerHTML = tempList;

    addActivities();
}

const changeFilters = (newFilter) => {
    filters = newFilter;
    createList();
}


window.addEventListener("load", async (event) => {

    let tempData = getData();

    if(tempData !== null && tempData !== undefined && tempData !== []) {
        data = tempData;
    }
    else {
        const response = await fetchData();
        data = await response.json();
        localStorage.setItem('data', JSON.stringify(data));
    }

    changeFilters("ALL");

    let theme = localStorage.getItem('theme');

    if(!theme) {
        let userTheme =  window.matchMedia('(prefers-color-scheme: dark)')

        if(userTheme.matches) {
            changeTheme(true);
        }
    }

    theme = localStorage.getItem('theme');
    changeTheme(theme === "darkmode");
});

document.querySelector('#changeTheme').addEventListener('click', (event) => {
    let tempTheme = localStorage.getItem('theme');

    if(tempTheme === "lightmode") {
        changeTheme(true);
    }
    else {
        changeTheme(false);
    }
})

const buttons = document.querySelectorAll('.filters button');

buttons.forEach((button) => {
    button.addEventListener('click', (event) => {
        buttons.forEach(btn => btn.classList.remove('active'));
        event.currentTarget.classList.add('active');
        let filter = event.currentTarget.dataset.filter;
        changeFilters(filter);
    });
});