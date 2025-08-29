import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import MetisMenu from 'metismenujs';
import { EventService } from '../../core/services/event.service';
import { Router, NavigationEnd } from '@angular/router';

import { HttpClient } from '@angular/common/http';
import * as CryptoJS from 'crypto-js';
import { MENU } from './menu';
import { MenuItem } from './menu.model';
import { TranslateService } from '@ngx-translate/core';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { ApiService } from 'src/app/services/api.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})

/**
 * Sidebar component
 */
export class SidebarComponent implements OnInit, AfterViewInit, OnChanges {
  @ViewChild('componentRef') scrollRef;
  @Input() isCondensed = false;
  menu: any;
  data: any;
  isMenuOpen: boolean = false;
  private secretKey = 'YOUR_SECRET_KEY';
  menuItems: MenuItem[] = [];

  @ViewChild('sideMenu') sideMenu: ElementRef;

  @Output() mobileMenuButtonClicked = new EventEmitter();

  constructor(private eventService: EventService, private router: Router, public translate: TranslateService, private http: HttpClient,
    private sharedService: ShareMethodService, private apiService: ApiService
  ) {
    router.events.forEach((event) => {
      if (event instanceof NavigationEnd) {
        this._activateMenuDropdown();
        this._scrollElement();
      }
    });
  }

  ngOnInit() {
    this.initialize();
    this._scrollElement();
  }

  openMrp() {
    alert();
  }

  menuR() {
    this.isMenuOpen = true;
  }

  ngAfterViewInit() {
    this.menu = new MetisMenu(this.sideMenu.nativeElement);
    this._activateMenuDropdown();

    // code for arrow-circle
    let arrow = document.querySelectorAll(".arrow");
    for (var i = 0; i < arrow.length; i++) {
      arrow[i].addEventListener("click", (e) => {
        let arrowParent: any = (e.target as HTMLElement).parentElement!.parentElement; // selecting main parent of arrow
        arrowParent.classList.toggle("showMenu");
      });
    }
    let sidebar = document.querySelector(".sidebar");
    let arrIcon = document.querySelector(".ul-icons-90");
    let sidebarBtn = document.querySelector(".ul-icons-90" || "#ul-icons-90" || ".ul-icons-0");
    sidebarBtn!.addEventListener("click", () => {
      sidebar!.classList.toggle("close");
      sidebar!.classList.toggle("pe-none");//for handle mobile menu toggle button overlap issue
      setTimeout(()=>{
        sidebar!.classList.toggle("pe-none");
      },1000);//for handle mobile menu toggle button overlap issue
      arrIcon!.classList.toggle("ul-icons-0");
      console.log("Closed");
    });
  }

  toggleMobileMenu(event: any) {
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
    this.isMenuOpen = !this.isMenuOpen;
  }

  ngOnChanges() {
    if (!this.isCondensed && this.sideMenu || this.isCondensed) {
      setTimeout(() => {
        this.menu = new MetisMenu(this.sideMenu.nativeElement);
      });
    } else if (this.menu) {
      this.menu.dispose();
    }
  }
  _scrollElement() {
    setTimeout(() => {
      if (document.getElementsByClassName("mm-active").length > 0) {
        const currentPosition = document.getElementsByClassName("mm-active")[0]['offsetTop'];
        if (currentPosition > 500)
          if (this.scrollRef.SimpleBar !== null)
            this.scrollRef.SimpleBar.getScrollElement().scrollTop =
              currentPosition + 300;
      }
    }, 300);
  }

  /**
   * remove active and mm-active class
   */
  _removeAllClass(className) {
    const els = document.getElementsByClassName(className);
    while (els[0]) {
      els[0].classList.remove(className);
    }
  }

  /**
   * Activate the parent dropdown
   */
  _activateMenuDropdown() {
    this._removeAllClass('mm-active');
    this._removeAllClass('mm-show');
    const links = document.getElementsByClassName('side-nav-link-ref');
    let menuItemEl = null;
    // tslint:disable-next-line: prefer-for-of
    const paths = [];
    for (let i = 0; i < links.length; i++) {
      paths.push(links[i]['pathname']);
    }
    var itemIndex = paths.indexOf(window.location.pathname);
    if (itemIndex === -1) {
      const strIndex = window.location.pathname.lastIndexOf('/');
      const item = window.location.pathname.substr(0, strIndex).toString();
      menuItemEl = links[paths.indexOf(item)];
    } else {
      menuItemEl = links[itemIndex];
    }
    if (menuItemEl) {
      menuItemEl.classList.add('active');
      const parentEl = menuItemEl.parentElement;
      if (parentEl) {
        parentEl.classList.add('mm-active');
        const parent2El = parentEl.parentElement.closest('ul');
        if (parent2El && parent2El.id !== 'side-menu') {
          parent2El.classList.add('mm-show');
          const parent3El = parent2El.parentElement;
          if (parent3El && parent3El.id !== 'side-menu') {
            parent3El.classList.add('mm-active');
            const childAnchor = parent3El.querySelector('.has-arrow');
            const childDropdown = parent3El.querySelector('.has-dropdown');
            if (childAnchor) { childAnchor.classList.add('mm-active'); }
            if (childDropdown) { childDropdown.classList.add('mm-active'); }
            const parent4El = parent3El.parentElement;
            if (parent4El && parent4El.id !== 'side-menu') {
              parent4El.classList.add('mm-show');
              const parent5El = parent4El.parentElement;
              if (parent5El && parent5El.id !== 'side-menu') {
                parent5El.classList.add('mm-active');
                const childanchor = parent5El.querySelector('.is-parent');
                if (childanchor && parent5El.id !== 'side-menu') { childanchor.classList.add('mm-active'); }
              }
            }
          }
        }
      }
    }

  }

  /**
   * Initialize
   */
  initialize(): void {
    this.menuItems = MENU;
    // this.apiService.getUserMenu();   
  //   this.menuItems = this.menuItems.filter(menuItem =>
  //     menuItem.id === 100 || this.apiService.getUserMenu().some(perMenuItem => perMenuItem.module_id === menuItem.id)
  // );
    const moduleIds = this.apiService.getUserMenu().map(item => item.module_id);
    console.log('getUserMenu module Ids:',moduleIds);
    console.log('this.menuItems',this.menuItems);
    const ModuleIdSet = new Set(moduleIds);
    const encryptedData = localStorage.getItem('puperm');
    let userPermission = encryptedData ? this.decryptData(encryptedData) : null;
    const filterMenuItems = (items) => {
      return items
        .filter(item => ModuleIdSet.has(item.id)) // Check if item's id is in idSet
        .map(item => {
          // If the item has subItems, filter them as well
          if (item.subItems) {
            return {
              ...item,
            //   subItems: item.subItems.filter(subItem => ModuleIdSet.has(subItem.id))            
              subItems: item.subItems.filter((subItem) => {
                if (Object.values(userPermission).some((value:any) => value.module_id==subItem.id && value.canview==1)){
                  return subItem;
                }
             })            
            };
          }
          return item;
        });
    };
    const filteredMenuItems = filterMenuItems(this.menuItems);
    this.menuItems = filteredMenuItems;
    this.menuItems.unshift({
      id: 100,
      label: 'MENUITEMS.DASHBOARDS.TEXT',
      icon: 'bx-home',
      link: '/',
      
    });
    console.log('filter menu items1111',this.menuItems);
  }

  private decryptData(encryptedData: string): any {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }
  /**
   * Returns true or false if given menu item has child or not
   * @param item menuItem
   */
  hasItems(item: MenuItem) {
    return item.subItems !== undefined ? item.subItems.length > 0 : false;
  }
}
