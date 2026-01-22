

$(document).ready(function () {
  window.electronAPI.init((data) => {
  });

  $('#toggleSidebar').on('click', function () {
     $('#wrapper').toggleClass('toggled');
   });

  $('#sidebarMenu a').on('click', function (e) {
    const children = $('#sidebarMenu').children()  
    for(child of children){
      $(child).removeClass('active');
    }
    $(this).addClass('active');
  });
});

