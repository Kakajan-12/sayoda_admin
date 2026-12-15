import type { IconType } from "react-icons";
import {
    LuInbox,
    LuSettings,
    LuImage,
    LuMails,
} from "react-icons/lu";
import { VscFeedback, VscTypeHierarchySub } from "react-icons/vsc";
import { HiOutlineUserGroup } from "react-icons/hi";
import { PiReadCvLogo } from "react-icons/pi";
import { IoLocationSharp } from "react-icons/io5";
import { FaPhoneSquareAlt } from "react-icons/fa";
import { MdTour, MdHotel, MdLocationCity } from "react-icons/md";
import { IoMdCheckmarkCircleOutline, IoIosCloseCircleOutline } from "react-icons/io";
import { TbCategoryFilled } from "react-icons/tb";
import { FaLocationDot, FaEarthAsia, FaMapLocationDot } from "react-icons/fa6";
import { RiLinksLine, RiQuestionAnswerLine } from "react-icons/ri";
import type { DictKey } from "./i18n/dictionary";

/**
 * Структура меню админки.
 *
 * Вынесена из компонента: этот же список нужен шапке, чтобы показать
 * название текущего раздела, и дашборду для быстрых переходов. Держать
 * три копии одного перечня — верный способ забыть про новый раздел в одном
 * из мест.
 *
 * Группы названы по тому, как часто в них заходят, а не по устройству базы:
 * «Каждый день» — заявки и настройки, дальше контент по разделам сайта.
 */

export interface NavLink {
    href: string;
    labelKey: DictKey;
    icon: IconType;
}

export interface NavGroup {
    key: string;
    titleKey: DictKey;
    links: NavLink[];
}

export const navGroups: NavGroup[] = [
    {
        key: 'daily',
        titleKey: 'nav.group.daily',
        links: [
            { href: '/admin/requests', labelKey: 'nav.requests', icon: LuInbox },
            { href: '/admin/settings', labelKey: 'nav.settings', icon: LuSettings },
        ],
    },
    {
        key: 'content',
        titleKey: 'nav.group.content',
        links: [
            { href: '/admin/banner', labelKey: 'nav.banner', icon: LuImage },
            { href: '/admin/destinations', labelKey: 'nav.destinations', icon: FaEarthAsia },
            { href: '/admin/regions', labelKey: 'nav.regions', icon: FaMapLocationDot },
            { href: '/admin/faq', labelKey: 'nav.faq', icon: RiQuestionAnswerLine },
            { href: '/admin/testimonials', labelKey: 'nav.testimonials', icon: VscFeedback },
            { href: '/admin/team', labelKey: 'nav.team', icon: HiOutlineUserGroup },
        ],
    },
    {
        key: 'hotels',
        titleKey: 'nav.group.hotels',
        links: [
            { href: '/admin/hotels', labelKey: 'nav.hotels', icon: MdHotel },
            { href: '/admin/cities', labelKey: 'nav.cities', icon: MdLocationCity },
        ],
    },
    {
        key: 'tours',
        titleKey: 'nav.group.tours',
        links: [
            { href: '/admin/tours', labelKey: 'nav.tours', icon: MdTour },
            { href: '/admin/tour-types', labelKey: 'nav.tourTypes', icon: VscTypeHierarchySub },
            { href: '/admin/tour-category', labelKey: 'nav.tourCategory', icon: TbCategoryFilled },
            { href: '/admin/include-items', labelKey: 'nav.includes', icon: IoMdCheckmarkCircleOutline },
            { href: '/admin/exclude-items', labelKey: 'nav.excludes', icon: IoIosCloseCircleOutline },
        ],
    },
    {
        key: 'blog',
        titleKey: 'nav.group.blog',
        links: [
            { href: '/admin/blogs', labelKey: 'nav.blogs', icon: PiReadCvLogo },
            { href: '/admin/blog-category', labelKey: 'nav.blogCategory', icon: TbCategoryFilled },
        ],
    },
    {
        key: 'contacts',
        titleKey: 'nav.group.contacts',
        links: [
            { href: '/admin/address', labelKey: 'nav.address', icon: IoLocationSharp },
            { href: '/admin/mails', labelKey: 'nav.mails', icon: LuMails },
            { href: '/admin/numbers', labelKey: 'nav.numbers', icon: FaPhoneSquareAlt },
            { href: '/admin/social-links', labelKey: 'nav.socialLinks', icon: RiLinksLine },
            { href: '/admin/locations', labelKey: 'nav.locations', icon: FaLocationDot },
        ],
    },
];

/** Раздел активен и на вложенных страницах: /admin/tours/edit-tour/32 — это «Туры». */
export const isActiveHref = (pathname: string, href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

/** Ищет раздел по адресу — шапке нужно название текущей страницы. */
export function findNavLink(pathname: string): NavLink | undefined {
    const all = navGroups.flatMap((g) => g.links);
    // Сначала самое длинное совпадение: /admin/tour-gallery не должен
    // определиться как /admin/tours.
    return [...all]
        .sort((a, b) => b.href.length - a.href.length)
        .find((link) => isActiveHref(pathname, link.href));
}
