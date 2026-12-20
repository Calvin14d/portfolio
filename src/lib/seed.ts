import { collection, doc, writeBatch, type Firestore } from 'firebase/firestore';
import { defaultCertificates, defaultProjects, defaultSiteContent, defaultSkills } from './defaults';

/**
 * Writes the built-in default content to Firestore.
 * Uses deterministic document IDs so running it again updates the defaults
 * instead of creating duplicates.
 */
export async function seedDefaults(db: Firestore): Promise<void> {
    const batch = writeBatch(db);

    batch.set(doc(db, 'siteContent', 'main'), defaultSiteContent);

    for (const { id, ...skill } of defaultSkills) {
        batch.set(doc(collection(db, 'skills'), id), skill);
    }

    for (const { id, ...project } of defaultProjects) {
        batch.set(doc(collection(db, 'projects'), id), project);
    }

    for (const { id, ...certificate } of defaultCertificates) {
        batch.set(doc(collection(db, 'certificates'), id), certificate);
    }

    await batch.commit();
}
